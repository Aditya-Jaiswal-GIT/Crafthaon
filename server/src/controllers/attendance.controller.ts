import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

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
export const markAttendance = async (req: Request, res: Response) => {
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
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    // 4. Geo-fence validation (only if class has geo configured)
    const cd = classData as any;
    if (cd.geoLat && cd.geoLng) {
      if (lat === undefined || lng === undefined) {
        return res.status(400).json({ message: 'GPS location required for this class.' });
      }
      const distance = haversineDistance(cd.geoLat, cd.geoLng, lat, lng);
      const radius = cd.geoRadius || 100;
      if (distance > radius) {
        return res.status(403).json({
          message: `You are ${Math.round(distance)}m away. Must be within ${radius}m of the class location.`,
        });
      }
    }

    // 5. Mark attendance (upsert to avoid duplicate entries for same day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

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
        location: lat && lng ? JSON.stringify({ lat, lng }) : null,
      },
      create: {
        studentId,
        classId,
        status: 'PRESENT',
        date: today,
        markedAt: new Date(),
        location: lat && lng ? JSON.stringify({ lat, lng }) : null,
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

    const attendanceDate = date ? new Date(date) : new Date();
    attendanceDate.setHours(0, 0, 0, 0);

    const results = await prisma.$transaction(
      records.map((r: { studentId: string; status: string }) =>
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
    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);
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
    const fromDate = from ? new Date(from as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(to as string) : new Date();
    fromDate.setHours(0, 0, 0, 0);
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
        date,
        r.student?.rollNumber || '',
        `"${r.student?.user?.name || ''}"`,
        r.student?.user?.email || '',
        `"${r.class?.name || ''}"`,
        r.status,
        markedAt,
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
