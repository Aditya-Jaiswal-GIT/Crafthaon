import { prisma } from '../../config/database';
import { parseExcel } from '../../services/excel.service';
import { hashPassword } from '../../utils/hash';

function buildStudentWhere(schoolId: string, query: Record<string, unknown>) {
  const search = String(query.search || '').trim();
  const classId = String(query.classId || '').trim();

  return {
    user: { schoolId },
    ...(classId ? { classId } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search } },
            { lastName: { contains: search } },
            { user: { email: { contains: search } } },
            { rollNumber: { contains: search } },
          ],
        }
      : {}),
  };
}

export async function getAllStudents(schoolId: string, query: Record<string, unknown>) {
  const page = Math.max(Number(query.page || 1), 1);
  const limit = Math.min(Math.max(Number(query.limit || 20), 1), 100);
  const where = buildStudentWhere(schoolId, query);

  const [items, total] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        class: true,
        user: { select: { id: true, email: true, status: true } },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { enrollmentDate: 'desc' },
    }),
    prisma.student.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getStudentById(id: string, schoolId: string) {
  return prisma.student.findFirst({
    where: { id, user: { schoolId } },
    include: {
      class: true,
      user: { select: { id: true, email: true, status: true, schoolId: true } },
    },
  });
}

export async function createStudent(schoolId: string, data: Record<string, unknown>) {
  const passwordHash = await hashPassword(String(data.password));

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: String(data.email).toLowerCase(),
        passwordHash,
        role: 'STUDENT',
        schoolId,
      },
    });

    return tx.student.create({
      data: {
        userId: user.id,
        firstName: String(data.firstName),
        lastName: String(data.lastName),
        classId: data.classId ? String(data.classId) : null,
        rollNumber: data.rollNumber ? String(data.rollNumber) : null,
        gender: data.gender ? String(data.gender) : null,
        phone: data.phone ? String(data.phone) : null,
        address: data.address ? String(data.address) : null,
        parentContact: data.parentContact ? String(data.parentContact) : null,
        emergencyContact: data.emergencyContact ? String(data.emergencyContact) : null,
        dateOfBirth: data.dateOfBirth ? new Date(String(data.dateOfBirth)) : null,
      },
      include: {
        class: true,
        user: { select: { id: true, email: true, status: true } },
      },
    });
  });
}

export async function updateStudent(id: string, schoolId: string, data: Record<string, unknown>) {
  const student = await prisma.student.findFirst({
    where: { id, user: { schoolId } },
  });

  if (!student) {
    throw new Error('STUDENT_NOT_FOUND');
  }

  await prisma.student.update({
    where: { id },
    data: {
      ...(data.firstName ? { firstName: String(data.firstName) } : {}),
      ...(data.lastName ? { lastName: String(data.lastName) } : {}),
      ...(data.classId !== undefined ? { classId: data.classId ? String(data.classId) : null } : {}),
      ...(data.rollNumber !== undefined ? { rollNumber: data.rollNumber ? String(data.rollNumber) : null } : {}),
      ...(data.gender !== undefined ? { gender: data.gender ? String(data.gender) : null } : {}),
      ...(data.phone !== undefined ? { phone: data.phone ? String(data.phone) : null } : {}),
      ...(data.address !== undefined ? { address: data.address ? String(data.address) : null } : {}),
      ...(data.parentContact !== undefined
        ? { parentContact: data.parentContact ? String(data.parentContact) : null }
        : {}),
      ...(data.emergencyContact !== undefined
        ? { emergencyContact: data.emergencyContact ? String(data.emergencyContact) : null }
        : {}),
      ...(data.dateOfBirth !== undefined
        ? { dateOfBirth: data.dateOfBirth ? new Date(String(data.dateOfBirth)) : null }
        : {}),
    },
  });

  return getStudentById(id, schoolId);
}

export async function deleteStudent(id: string, schoolId: string) {
  const student = await prisma.student.findFirst({
    where: { id, user: { schoolId } },
  });

  if (!student) {
    throw new Error('STUDENT_NOT_FOUND');
  }

  await prisma.user.update({
    where: { id: student.userId },
    data: { status: 'INACTIVE' },
  });
}

export async function getStudentAttendanceSummary(studentId: string, schoolId: string) {
  const student = await getStudentById(studentId, schoolId);
  if (!student) {
    throw new Error('STUDENT_NOT_FOUND');
  }

  const records = await prisma.attendance.findMany({
    where: { studentId },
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

export async function getStudentGradesSummary(studentId: string, schoolId: string) {
  const student = await getStudentById(studentId, schoolId);
  if (!student) {
    throw new Error('STUDENT_NOT_FOUND');
  }

  return prisma.grade.findMany({
    where: { studentId },
    include: { subject: true, class: true },
    orderBy: [{ academicYear: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function bulkUploadStudents(schoolId: string, buffer: Buffer) {
  const defaultPassword = await hashPassword('Student@Crafthaon123');
  const { rows, errors } = parseExcel(
    buffer,
    ['First Name', 'Last Name', 'Email'],
    (row) => {
      if (!row['First Name'] || !row['Last Name'] || !row['Email']) {
        return null;
      }

      return {
        firstName: String(row['First Name']).trim(),
        lastName: String(row['Last Name']).trim(),
        email: String(row['Email']).trim().toLowerCase(),
        rollNumber: String(row['Roll Number'] || '').trim(),
      };
    }
  );

  const result = { created: 0, failed: errors.length, errors: [...errors] };

  for (const [index, row] of rows.entries()) {
    try {
      await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: row.email,
            passwordHash: defaultPassword,
            role: 'STUDENT',
            firstName: row.firstName,
            lastName: row.lastName,
            schoolId,
          },
        });

        await tx.student.create({
          data: {
            userId: user.id,
            firstName: row.firstName,
            lastName: row.lastName,
            rollNumber: row.rollNumber || null,
          },
        });
      });

      result.created += 1;
    } catch (error) {
      result.failed += 1;
      result.errors.push({
        row: index + 2,
        message: error instanceof Error ? error.message : 'Failed to create student',
      });
    }
  }

  return result;
}
