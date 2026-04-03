import { prisma } from '../../config/database';

function normalizeDate(date: string) {
  return new Date(new Date(date).setHours(0, 0, 0, 0));
}

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export async function markAttendance(
  data: {
    classId: string;
    date: string;
    studentIds?: string[];
    statusMap?: Record<string, AttendanceStatus>;
    records?: Array<{ studentId: string; status: AttendanceStatus; notes?: string }>;
  },
  markedById: string,
  schoolId: string
) {
  // Validate class belongs to school
  const cls = await prisma.class.findFirst({ where: { id: data.classId, schoolId } });
  if (!cls) throw new Error('CLASS_NOT_FOUND');

  const targetDate = normalizeDate(data.date);
  const records =
    data.records ??
    (data.studentIds || []).map((studentId) => ({
      studentId,
      status: data.statusMap?.[studentId] ?? 'ABSENT',
      notes: undefined,
    }));

  return prisma.$transaction(
    records.map((record) =>
      prisma.attendance.upsert({
        where: {
          studentId_classId_date: {
            studentId: record.studentId,
            classId: data.classId,
            date: targetDate,
          },
        },
        update: {
          status: record.status,
          notes: record.notes,
          markedById,
        },
        create: {
          studentId: record.studentId,
          classId: data.classId,
          date: targetDate,
          status: record.status,
          notes: record.notes,
          markedById,
        },
      })
    )
  );
}

export async function bulkMarkAttendance(
  data: {
    classId: string;
    date: string;
    records: Array<{ studentId: string; status: AttendanceStatus; notes?: string }>;
  },
  markedById: string,
  schoolId: string
) {
  return markAttendance(data, markedById, schoolId);
}

export async function getAttendanceByClass(classId: string, date: string, schoolId: string) {
  const targetDate = normalizeDate(date);
  const classroom = await prisma.class.findFirst({
    where: { id: classId, schoolId },
    include: {
      students: true,
    },
  });

  if (!classroom) {
    throw new Error('CLASS_NOT_FOUND');
  }

  const attendance = await prisma.attendance.findMany({
    where: { classId, date: targetDate },
  });

  return classroom.students.map((student) => ({
    studentId: student.id,
    name: `${student.firstName} ${student.lastName}`,
    rollNumber: student.rollNumber,
    status: attendance.find((entry) => entry.studentId === student.id)?.status ?? null,
  }));
}

export async function getStudentAttendance(
  studentId: string,
  schoolId: string,
  filters: { from?: string; to?: string; classId?: string }
) {
  const student = await prisma.student.findFirst({
    where: { id: studentId, user: { schoolId } },
  });

  if (!student) {
    throw new Error('STUDENT_NOT_FOUND');
  }

  const records = await prisma.attendance.findMany({
    where: {
      studentId,
      ...(filters.classId ? { classId: filters.classId } : {}),
      date: {
        ...(filters.from ? { gte: normalizeDate(filters.from) } : {}),
        ...(filters.to ? { lte: normalizeDate(filters.to) } : {}),
      },
    },
    include: { class: true },
    orderBy: { date: 'desc' },
  });

  const present = records.filter((record) => record.status === 'PRESENT').length;
  const absent = records.filter((record) => record.status === 'ABSENT').length;
  const late = records.filter((record) => record.status === 'LATE').length;
  const excused = records.filter((record) => record.status === 'EXCUSED').length;
  const total = records.length;

  return {
    records,
    summary: {
      present,
      absent,
      late,
      excused,
      total,
      percentage: total ? Number(((present / total) * 100).toFixed(2)) : 0,
    },
  };
}

export async function getClassAttendanceHistory(classId: string, schoolId: string) {
  const classroom = await prisma.class.findFirst({ where: { id: classId, schoolId } });
  if (!classroom) throw new Error('CLASS_NOT_FOUND');

  return prisma.attendance.findMany({
    where: { classId },
    orderBy: { date: 'desc' },
    include: { markedBy: { select: { email: true } } }
  });
}

export async function uploadAttendanceFromExcel(
  schoolId: string,
  buffer: Buffer,
  classId: string,
  date: string,
  markedById: string
) {
  const { parseExcel } = await import('../../services/excel.service');
  const { rows, errors } = parseExcel(
    buffer,
    ['Roll Number', 'Status'],
    (row) => {
      if (!row['Roll Number'] || !row['Status']) return null;
      return {
        rollNumber: String(row['Roll Number']).trim(),
        status: String(row['Status']).toUpperCase() as AttendanceStatus
      };
    }
  );

  const students = await prisma.student.findMany({
    where: { classId, user: { schoolId } },
    select: { id: true, rollNumber: true }
  });

  const studentMap = new Map(students.map(s => [s.rollNumber, s.id]));
  const finalRecords = [];

  for (const row of rows) {
    const studentId = studentMap.get(row.rollNumber);
    if (studentId) {
      finalRecords.push({ studentId, status: row.status });
    } else {
      errors.push({ row: 0, message: `Roll ${row.rollNumber} not found in this class.` });
    }
  }

  if (finalRecords.length > 0) {
    await markAttendance({ classId, date, records: finalRecords }, markedById, schoolId);
  }

  return { successCount: finalRecords.length, errorCount: errors.length, errors };
}
