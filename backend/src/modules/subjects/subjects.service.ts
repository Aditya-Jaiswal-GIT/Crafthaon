import { prisma } from '../../config/database';

export const subjectsService = {
  async listSubjects(schoolId: string) {
    return await prisma.subject.findMany({
      where: { schoolId },
      include: {
        department: { select: { name: true } },
        teachers: {
          include: {
            teacher: { select: { firstName: true, lastName: true } }
          }
        }
      }
    });
  },

  async createSubject(schoolId: string, data: any) {
    return await prisma.subject.create({
      data: {
        ...data,
        schoolId
      }
    });
  },

  async updateSubject(id: string, schoolId: string, data: any) {
    return await prisma.subject.update({
      where: { id, schoolId },
      data
    });
  },

  async deleteSubject(id: string, schoolId: string) {
    return await prisma.subject.delete({
      where: { id, schoolId }
    });
  },

  async assignTeacher(subjectId: string, teacherId: string, schoolId: string) {
    // Both must belong to same school
    const subject = await prisma.subject.findFirst({ where: { id: subjectId, schoolId } });
    const teacher = await prisma.teacher.findFirst({ where: { id: teacherId, user: { schoolId } } });

    if (!subject || !teacher) {
      throw new Error('Subject or Teacher not found');
    }

    return await prisma.teacherSubject.upsert({
      where: {
        teacherId_subjectId: { teacherId, subjectId }
      },
      create: { teacherId, subjectId },
      update: {}
    });
  }
};
