import { prisma } from '../../config/database';
import { parseExcel } from '../../services/excel.service';
import { hashPassword } from '../../utils/hash';

export async function getAllTeachers(schoolId: string, query: Record<string, unknown>) {
  const search = String(query.search || '').trim();
  const departmentId = String(query.departmentId || '').trim();

  return prisma.teacher.findMany({
    where: {
      user: { schoolId },
      ...(departmentId ? { departmentId } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search } },
              { lastName: { contains: search } },
              { user: { email: { contains: search } } },
            ],
          }
        : {}),
    },
    include: {
      department: true,
      classes: true,
      subjects: { include: { subject: true } },
      user: { select: { email: true, status: true } },
    },
    orderBy: { firstName: 'asc' },
  });
}

export async function getTeacherById(id: string, schoolId: string) {
  return prisma.teacher.findFirst({
    where: { id, user: { schoolId } },
    include: {
      department: true,
      classes: true,
      subjects: { include: { subject: true } },
      user: { select: { email: true, status: true } },
    },
  });
}

export async function createTeacher(schoolId: string, data: Record<string, unknown>) {
  const passwordHash = await hashPassword(String(data.password));

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: String(data.email).toLowerCase(),
        passwordHash,
        role: 'TEACHER',
        firstName: String(data.firstName),
        lastName: String(data.lastName),
        schoolId,
      },
    });

    return tx.teacher.create({
      data: {
        userId: user.id,
        firstName: String(data.firstName),
        lastName: String(data.lastName),
        phone: data.phone ? String(data.phone) : null,
        address: data.address ? String(data.address) : null,
        qualifications: data.qualifications ? String(data.qualifications) : null,
        departmentId: data.departmentId ? String(data.departmentId) : null,
        hireDate: data.hireDate ? new Date(String(data.hireDate)) : null,
      },
    });
  });
}

export async function updateTeacher(id: string, schoolId: string, data: Record<string, unknown>) {
  const teacher = await prisma.teacher.findFirst({
    where: { id, user: { schoolId } },
  });

  if (!teacher) {
    throw new Error('TEACHER_NOT_FOUND');
  }

  await prisma.teacher.update({
    where: { id },
    data: {
      ...(data.firstName ? { firstName: String(data.firstName) } : {}),
      ...(data.lastName ? { lastName: String(data.lastName) } : {}),
      ...(data.phone !== undefined ? { phone: data.phone ? String(data.phone) : null } : {}),
      ...(data.address !== undefined ? { address: data.address ? String(data.address) : null } : {}),
      ...(data.qualifications !== undefined
        ? { qualifications: data.qualifications ? String(data.qualifications) : null }
        : {}),
      ...(data.departmentId !== undefined
        ? { departmentId: data.departmentId ? String(data.departmentId) : null }
        : {}),
      ...(data.hireDate !== undefined ? { hireDate: data.hireDate ? new Date(String(data.hireDate)) : null } : {}),
    },
  });

  return getTeacherById(id, schoolId);
}

export async function deleteTeacher(id: string, schoolId: string) {
  const teacher = await prisma.teacher.findFirst({
    where: { id, user: { schoolId } },
  });

  if (!teacher) {
    throw new Error('TEACHER_NOT_FOUND');
  }

  await prisma.user.update({
    where: { id: teacher.userId },
    data: { status: 'INACTIVE' },
  });
}

export async function assignSubject(teacherId: string, subjectId: string, schoolId: string) {
  const teacher = await prisma.teacher.findFirst({
    where: { id: teacherId, user: { schoolId } },
  });

  if (!teacher) {
    throw new Error('TEACHER_NOT_FOUND');
  }

  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, schoolId },
  });

  if (!subject) {
    throw new Error('SUBJECT_NOT_FOUND');
  }

  return prisma.teacherSubject.upsert({
    where: { teacherId_subjectId: { teacherId, subjectId } },
    update: {},
    create: { teacherId, subjectId },
  });
}

export async function bulkUploadTeachers(schoolId: string, buffer: Buffer) {
  const defaultPassword = await hashPassword('Teacher@Crafthaon123');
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
        departmentId: String(row['Department ID'] || '').trim(),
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
            role: 'TEACHER',
            firstName: row.firstName,
            lastName: row.lastName,
            schoolId,
          },
        });

        await tx.teacher.create({
          data: {
            userId: user.id,
            firstName: row.firstName,
            lastName: row.lastName,
            departmentId: row.departmentId || null,
          },
        });
      });

      result.created += 1;
    } catch (error) {
      result.failed += 1;
      result.errors.push({
        row: index + 2,
        message: error instanceof Error ? error.message : 'Failed to create teacher',
      });
    }
  }

  return result;
}
