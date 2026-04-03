import { prisma } from '../../config/database';

export const timetableService = {
  async createTimetable(schoolId: string, classId: string, term: string, year: number) {
    // Verify class belongs to school
    const cls = await prisma.class.findFirst({
      where: {
        id: classId,
        schoolId
      }
    });

    if (!cls) {
      throw new Error('Class not found in this school');
    }

    return await prisma.timetable.create({
      data: {
        classId,
        term,
        academicYear: year,
        isActive: false
      }
    });
  },

  async addSlot(timetableId: string, schoolId: string, slotData: any) {
    const timetable = await prisma.timetable.findFirst({
      where: {
        id: timetableId,
        class: { schoolId }
      }
    });

    if (!timetable) {
      throw new Error('Timetable not found');
    }

    // Check for teacher conflict
    const conflict = await prisma.timetableSlot.findFirst({
      where: {
        teacherId: slotData.teacherId,
        dayOfWeek: slotData.dayOfWeek,
        startTime: slotData.startTime,
        timetable: { isActive: true }
      }
    });

    if (conflict) {
      throw new Error(`Teacher is already booked for this slot in class ${conflict.timetableId}`);
    }

    return await prisma.timetableSlot.create({
      data: {
        ...slotData,
        timetableId
      }
    });
  },

  async getTimetableByClass(classId: string, schoolId: string, term?: string, year?: number) {
    return await prisma.timetable.findFirst({
      where: {
        classId,
        class: { schoolId },
        ...(term && { term }),
        ...(year && { academicYear: year }),
        isActive: true
      },
      include: {
        slots: {
          include: {
            subject: { select: { name: true, code: true } },
            teacher: { select: { firstName: true, lastName: true } }
          },
          orderBy: [
            { dayOfWeek: 'asc' },
            { startTime: 'asc' }
          ]
        }
      }
    });
  },

  async activateTimetable(timetableId: string, schoolId: string) {
    const timetable = await prisma.timetable.findFirst({
      where: {
        id: timetableId,
        class: { schoolId }
      }
    });

    if (!timetable) {
      throw new Error('Timetable not found');
    }

    // Deactivate others for the same class
    await prisma.timetable.updateMany({
      where: {
        classId: timetable.classId,
        isActive: true
      },
      data: { isActive: false }
    });

    return await prisma.timetable.update({
      where: { id: timetableId },
      data: { isActive: true }
    });
  },

  async scheduleExtraClass(classId: string, slotData: any, schoolId: string) {
    const timetable = await prisma.timetable.findFirst({
      where: {
        classId,
        class: { schoolId },
        isActive: true
      }
    });

    if (!timetable) {
      throw new Error('Active timetable not found for this class. Activate a timetable first.');
    }

    return await prisma.timetableSlot.create({
      data: {
        ...slotData,
        timetableId: timetable.id,
        isExtraClass: true
      }
    });
  },

  async getTeacherTimetable(teacherId: string, schoolId: string) {
    return await prisma.timetableSlot.findMany({
      where: {
        teacherId,
        timetable: { class: { schoolId }, isActive: true }
      },
      include: {
        timetable: {
          include: {
            class: { select: { name: true } }
          }
        },
        subject: { select: { name: true } }
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' }
      ]
    });
  },

  async generateAITimetable(classId: string, schoolId: string, subjects: string[]) {
    // 1. Validate class and school
    const cls = await prisma.class.findUnique({ where: { id: classId } });
    if (!cls || cls.schoolId !== schoolId) throw new Error('Invalid class or school');

    // 2. Fetch required data
    const subjectList = await prisma.subject.findMany({
      where: { id: { in: subjects }, schoolId }
    });

    if (subjectList.length === 0) throw new Error('No valid subjects provided');

    // 3. Create draft timetable
    const tt = await prisma.timetable.create({
      data: {
        classId,
        term: 'Term 1', // Default
        academicYear: cls.year,
        isActive: false
      }
    });

    // 4. Generation Logic (Round-Robin + Conflict Detection)
    const days = [1, 2, 3, 4, 5]; // Mon-Fri
    const periods = [
      { start: '08:30', end: '09:30' },
      { start: '09:30', end: '10:30' },
      { start: '10:45', end: '11:45' },
      { start: '11:45', end: '12:45' },
      { start: '13:30', end: '14:30' },
    ];

    let subjectIdx = 0;
    const slots = [];

    for (const day of days) {
      for (const period of periods) {
        const subject = subjectList[subjectIdx % subjectList.length];
        
        // Find an available teacher for this subject who is NOT busy at this time
        const teachers = await prisma.teacherSubject.findMany({
          where: { subjectId: subject.id },
          include: { teacher: true }
        });

        let selectedTeacher = null;
        for (const ts of teachers) {
          const conflict = await prisma.timetableSlot.findFirst({
            where: {
              teacherId: ts.teacherId,
              dayOfWeek: day,
              startTime: period.start,
              timetable: { isActive: true }
            }
          });

          if (!conflict) {
            selectedTeacher = ts.teacherId;
            break;
          }
        }

        if (selectedTeacher) {
          slots.push({
            timetableId: tt.id,
            dayOfWeek: day,
            startTime: period.start,
            endTime: period.end,
            subjectId: subject.id,
            teacherId: selectedTeacher,
            roomNumber: 'A1'
          });
        }
        subjectIdx++;
      }
    }

    if (slots.length > 0) {
      await prisma.timetableSlot.createMany({ data: slots });
    }

    // 5. AUTO-SCHEDULE EXTRA CLASSES for struggling students (avg < 50%)
    // Get students in this class
    const students = await prisma.student.findMany({
      where: { classId },
      include: { grades: true }
    });

    const strugglingSubjects = new Set<string>();
    for (const student of students) {
       // Group grades by subject and calculate average
       const subjectGrades: Record<string, { totalMarks: number, maxMarks: number }> = {};
       student.grades.forEach((g: any) => {
         if (!subjectGrades[g.subjectId]) subjectGrades[g.subjectId] = { totalMarks: 0, maxMarks: 0 };
         subjectGrades[g.subjectId].totalMarks += g.marksObtained;
         subjectGrades[g.subjectId].maxMarks += g.maxMarks;
       });

       for (const subjectId in subjectGrades) {
         const avg = (subjectGrades[subjectId].totalMarks / subjectGrades[subjectId].maxMarks) * 100;
         if (avg < 50) {
           strugglingSubjects.add(subjectId);
         }
       }
    }

    // Schedule extra classes on Saturday (day 6) for struggling subjects
    const saturdayPeriods = [
      { start: '09:00', end: '10:30' },
      { start: '10:45', end: '12:15' }
    ];

    let pIdx = 0;
    for (const subId of strugglingSubjects) {
      if (pIdx >= saturdayPeriods.length) break;
      
      const teacher = await prisma.teacherSubject.findFirst({ where: { subjectId: subId } });
      if (teacher) {
        await prisma.timetableSlot.create({
          data: {
            timetableId: tt.id,
            dayOfWeek: 6,
            startTime: saturdayPeriods[pIdx].start,
            endTime: saturdayPeriods[pIdx].end,
            subjectId: subId,
            teacherId: teacher.teacherId,
            isExtraClass: true,
            roomNumber: 'Lab-Extra'
          }
        });
        pIdx++;
      }
    }

    return tt;
  }
};
