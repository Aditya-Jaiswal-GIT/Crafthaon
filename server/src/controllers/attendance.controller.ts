import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// --- Haversine formula to compute distance in meters between two lat/lng points ---
function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizeDate(input?: string | Date) {
  const date = input ? new Date(input) : new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function csvCell(value: unknown) {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

// GET /api/attendance/qr/:classId
// Generates a signed JWT payload (valid for 15 minutes) for the QR code
export const generateQRPayload = async (req: Request, res: Response) => {
  try {
    const classData = await prisma.class.findUnique({ where: { id: req.params.classId as string } });
    if (!classData) return res.status(404).json({ message: 'Class not found' });

    const payload = {
      classId: classData.id,
      className: classData.name,
      type: 'ATTENDANCE_QR',
      iat: Math.floor(Date.now() / 1000),
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });

    res.json({ token, classId: classData.id, className: classData.name, expiresIn: 900 });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/attendance
// Mark attendance for a student. Validates geo-fence if class has one.
export const markAttendance = async (req: AuthRequest, res: Response) => {
  const { qrToken, studentId, lat, lng } = req.body;

  try {
    // 1. Verify QR token
    let decoded: any;
    try {
      decoded = jwt.verify(qrToken, JWT_SECRET);
    } catch {
      return res.status(400).json({ message: 'QR code is invalid or has expired (15-minute window).' });
    }

    if (decoded.type !== 'ATTENDANCE_QR') {
      return res.status(400).json({ message: 'Invalid QR type.' });
    }

    const classId = decoded.classId;

    // 2. Load class to check geo-fence
    const classData = await prisma.class.findUnique({ where: { id: classId } });
    if (!classData) return res.status(404).json({ message: 'Class not found.' });

    // 3. Check student exists and is in this class
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { user: { select: { id: true, role: true } } },
    });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    if (student.classId !== classId) {
      return res.status(400).json({ message: 'Student is not assigned to this class.' });
    }

    if (req.user?.role === 'STUDENT' && req.user.id !== student.userId) {
      return res.status(403).json({ message: 'Students can only mark their own attendance.' });
    }

    // 4. Geo-fence validation (only if class has geo configured)
    const cd = classData as any;
    if (cd.geoLat != null && cd.geoLng != null) {
      const parsedLat = typeof lat === 'string' ? Number(lat) : lat;
      const parsedLng = typeof lng === 'string' ? Number(lng) : lng;

      if (parsedLat === undefined || parsedLng === undefined || Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
        return res.status(400).json({ message: 'GPS location required for this class.' });
      }

      const distance = haversineDistance(cd.geoLat, cd.geoLng, parsedLat, parsedLng);
      const radius = cd.geoRadius || 100;
      if (distance > radius) {
        return res.status(403).json({
          message: `You are ${Math.round(distance)}m away. Must be within ${radius}m of the class location.`,
        });
      }
    }

    // 5. Mark attendance (upsert to avoid duplicate entries for same day)
    const today = normalizeDate();

    const parsedLat = typeof lat === 'string' ? Number(lat) : lat;
    const parsedLng = typeof lng === 'string' ? Number(lng) : lng;
    const location = parsedLat != null && parsedLng != null ? JSON.stringify({ lat: parsedLat, lng: parsedLng }) : null;

    const attendance = await (prisma.attendance as any).upsert({
      where: {
        studentId_classId_date: {
          studentId,
          classId,
          date: today,
        },
      },
      update: {
        status: 'PRESENT',
        markedAt: new Date(),
        location,
      },
      create: {
        studentId,
        classId,
        status: 'PRESENT',
        date: today,
        markedAt: new Date(),
        location,
      },
    });

    res.status(201).json({ message: 'Attendance marked successfully!', attendance });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/attendance/bulk
// Bulk mark attendance for multiple students at once
export const bulkMarkAttendance = async (req: Request, res: Response) => {
  const { classId, records, date } = req.body;
  // records: [{ studentId, status }]

  try {
    if (!classId || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'classId and records array are required.' });
    }

    const classData = await prisma.class.findUnique({ where: { id: classId } });
    if (!classData) {
      return res.status(404).json({ message: 'Class not found.' });
    }

    const normalizedRecords = Array.from(
      new Map(
        records
          .filter((record: any) => record?.studentId)
          .map((record: { studentId: string; status: string }) => [record.studentId, {
            studentId: record.studentId,
            status: String(record.status || '').toUpperCase(),
          }])
      ).values()
    );

    if (normalizedRecords.length === 0) {
      return res.status(400).json({ message: 'At least one attendance record is required.' });
    }

    const validStatuses = new Set(['PRESENT', 'ABSENT', 'LATE']);
    const invalidStatus = normalizedRecords.find((record) => !validStatuses.has(record.status));
    if (invalidStatus) {
      return res.status(400).json({ message: `Invalid attendance status: ${invalidStatus.status}` });
    }

    const studentIds = normalizedRecords.map((record) => record.studentId);
    const classStudents = await prisma.student.findMany({
      where: { id: { in: studentIds }, classId },
      select: { id: true },
    });

    if (classStudents.length !== studentIds.length) {
      const validStudentIds = new Set(classStudents.map((student) => student.id));
      const invalidStudentIds = studentIds.filter((studentId) => !validStudentIds.has(studentId));
      return res.status(400).json({
        message: 'One or more students are not assigned to this class.',
        invalidStudentIds,
      });
    }

    const attendanceDate = normalizeDate(date);

    const results = await prisma.$transaction(
      normalizedRecords.map((r: { studentId: string; status: string }) =>
        (prisma.attendance as any).upsert({
          where: {
            studentId_classId_date: {
              studentId: r.studentId,
              classId,
              date: attendanceDate,
            },
          },
          update: { status: r.status, markedAt: new Date() },
          create: {
            studentId: r.studentId,
            classId,
            status: r.status,
            date: attendanceDate,
            markedAt: new Date(),
          },
        })
      )
    );

    res.json({ message: `${results.length} attendance records saved.`, count: results.length });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/attendance/class/:classId
// Get attendance for a class on a specific date (default: today)
export const getAttendanceByClass = async (req: Request, res: Response) => {
  const { date } = req.query;

  try {
    const targetDate = normalizeDate(date as string | undefined);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const attendances = await prisma.attendance.findMany({
      where: {
        classId: req.params.classId as string,
        date: { gte: targetDate, lt: nextDay },
      },
      include: {
        student: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
      orderBy: { markedAt: 'asc' } as any,
    });

    // Also get all students in this class to show absent ones
    const allStudents = await prisma.student.findMany({
      where: { classId: req.params.classId as string },
      include: { user: { select: { name: true, email: true } } },
    });

    const markedIds = new Set(attendances.map((a) => a.studentId));
    const absentStudents = allStudents
      .filter((s) => !markedIds.has(s.id))
      .map((s) => ({
        id: null,
        studentId: s.id,
        status: 'ABSENT',
        student: s,
        date: targetDate,
        markedAt: null,
      }));

    res.json({ date: targetDate, marked: attendances, absent: absentStudents });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/attendance/student/:studentId
// Get a student's attendance history
export const getStudentAttendance = async (req: Request, res: Response) => {
  try {
    const attendances = await prisma.attendance.findMany({
      where: { studentId: req.params.studentId as string },
      include: { class: { select: { name: true } } },
      orderBy: { date: 'desc' },
      take: 60,
    });
    res.json(attendances);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/attendance/export/:classId
// Export attendance as CSV
export const exportAttendanceCSV = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query;
    const fromDate = from ? normalizeDate(from as string) : normalizeDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const toDate = to ? normalizeDate(to as string) : normalizeDate();
    toDate.setHours(23, 59, 59, 999);

    const records = await prisma.attendance.findMany({
      where: {
        classId: req.params.classId as string,
        date: { gte: fromDate, lte: toDate },
      },
      include: {
        student: { include: { user: { select: { name: true, email: true } } } },
        class: { select: { name: true } },
      },
      orderBy: [{ date: 'asc' }, { student: { rollNumber: 'asc' } }],
    });

    const header = 'Date,Roll Number,Student Name,Email,Class,Status,Marked At\n';
    const rows = records.map((r: any) => {
      const date = new Date(r.date).toLocaleDateString();
      const markedAt = r.markedAt ? new Date(r.markedAt).toLocaleString() : '';
      return [
        csvCell(date),
        csvCell(r.student?.rollNumber || ''),
        csvCell(r.student?.user?.name || ''),
        csvCell(r.student?.user?.email || ''),
        csvCell(r.class?.name || ''),
        csvCell(r.status),
        csvCell(markedAt),
      ].join(',');
    });

    const csv = header + rows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="attendance_${req.params.classId}.csv"`);
    res.send(csv);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
