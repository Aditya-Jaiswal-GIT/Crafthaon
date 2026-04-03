import { prisma } from '../../config/database';

export async function getAllDepartments(schoolId: string) {
  return prisma.department.findMany({
    where: { schoolId },
    include: {
      _count: {
        select: {
          teachers: true,
          subjects: true,
        },
      },
    },
  });
}

export async function getDepartmentById(id: string, schoolId: string) {
  return prisma.department.findFirst({
    where: { id, schoolId },
    include: {
      teachers: true,
      subjects: true,
    },
  });
}

export async function createDepartment(schoolId: string, data: any) {
  return prisma.department.create({
    data: { ...data, schoolId },
  });
}

export async function updateDepartment(id: string, schoolId: string, data: any) {
  return prisma.department.updateMany({
    where: { id, schoolId },
    data,
  });
}

export async function deleteDepartment(id: string, schoolId: string) {
  return prisma.department.deleteMany({
    where: { id, schoolId },
  });
}
