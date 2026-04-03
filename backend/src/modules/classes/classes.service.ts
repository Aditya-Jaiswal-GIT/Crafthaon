import { prisma } from '../../config/database';

export async function getAllClasses(schoolId: string) {
  return prisma.class.findMany({
    where: { schoolId },
    include: {
      teacher: true,
      _count: {
        select: {
          students: true,
        },
      },
    },
  });
}

export async function getClassById(id: string, schoolId: string) {
  return prisma.class.findFirst({
    where: { id, schoolId },
    include: {
      teacher: true,
      students: true,
    },
  });
}

export async function createClass(schoolId: string, data: any) {
  return prisma.class.create({
    data: { ...data, schoolId },
  });
}

export async function updateClass(id: string, schoolId: string, data: any) {
  return prisma.class.updateMany({
    where: { id, schoolId },
    data,
  });
}

export async function deleteClass(id: string, schoolId: string) {
  return prisma.class.deleteMany({
    where: { id, schoolId },
  });
}
