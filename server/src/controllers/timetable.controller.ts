import { Response } from 'express';
import prisma from '../config/prisma.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

type TimetableSlot = {
  day: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subject: string;
  teacherId: string | null;
  teacherName: string;
};

type GeneratedClassSchedule = {
  classId: string;
  className: string;
  homeroomTeacher: string;
  slots: TimetableSlot[];
};

const DEFAULT_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DEFAULT_SUBJECTS = ['Mathematics', 'Science', 'English', 'Computer'];

const toTimeLabel = (hour: number, minute: number) => {
  const h = String(hour).padStart(2, '0');
  const m = String(minute).padStart(2, '0');
  return `${h}:${m}`;
};

const toPeriodWindow = (startHour: number, periodNumber: number) => {
  const minutesPerPeriod = 50;
  const breakMinutes = 10;
  const startTotalMinutes = startHour * 60 + (periodNumber - 1) * (minutesPerPeriod + breakMinutes);
  const endTotalMinutes = startTotalMinutes + minutesPerPeriod;

  const startH = Math.floor(startTotalMinutes / 60);
  const startM = startTotalMinutes % 60;
  const endH = Math.floor(endTotalMinutes / 60);
  const endM = endTotalMinutes % 60;

  return {
    startTime: toTimeLabel(startH, startM),
    endTime: toTimeLabel(endH, endM),
  };
};

const pickSubject = (subjectCounts: Map<string, number>, subjects: string[], salt: number) => {
  const sorted = [...subjects].sort((a, b) => {
    const countA = subjectCounts.get(a) || 0;
    const countB = subjectCounts.get(b) || 0;
    if (countA !== countB) return countA - countB;
    return a.localeCompare(b);
  });

  const idx = salt % sorted.length;
  return sorted[idx];
};

export const generateAiTimetable = async (req: AuthRequest, res: Response) => {
  try {
    const institutionId = req.user?.institutionId || undefined;
    const rawDays: unknown[] = Array.isArray(req.body?.days) ? req.body.days : DEFAULT_DAYS;
    const days: string[] = rawDays.map((d) => String(d).trim()).filter(Boolean);
    const periodsPerDay = Math.min(10, Math.max(4, Number(req.body?.periodsPerDay) || 6));
    const startHour = Math.min(10, Math.max(6, Number(req.body?.startHour) || 8));

    const rawSubjects: unknown[] = Array.isArray(req.body?.subjects) ? req.body.subjects : DEFAULT_SUBJECTS;
    const subjects: string[] = Array.from(
      new Set(rawSubjects.map((s: unknown) => String(s).trim()).filter(Boolean))
    );

    if (subjects.length === 0) {
      return res.status(400).json({ message: 'At least one subject is required to generate a timetable.' });
    }

    const classes = await prisma.class.findMany({
      where: institutionId ? { institutionId } : {},
      include: {
        teacher: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });

    if (classes.length === 0) {
      return res.status(404).json({ message: 'No classes found for timetable generation.' });
    }

    const teachers = await prisma.teacher.findMany({
      where: institutionId ? { user: { institutionId } } : {},
      include: {
        user: { select: { name: true, email: true, institutionId: true } },
      },
      orderBy: { user: { name: 'asc' } },
    });

    const totalSlots = classes.length * days.length * periodsPerDay;
    const teacherCapacityBase = Math.ceil(totalSlots / Math.max(teachers.length, 1));
    const teacherHardLimit = teacherCapacityBase + 2;

    const teacherLoad = new Map<string, number>();
    teachers.forEach((teacher) => teacherLoad.set(teacher.id, 0));

    const slotTeacherUsage = new Map<string, Set<string>>();

    const schedules: GeneratedClassSchedule[] = [];

    for (const classItem of classes) {
      const subjectCounts = new Map<string, number>();
      subjects.forEach((subject) => subjectCounts.set(subject, 0));

      const slots: TimetableSlot[] = [];
      const homeroom = classItem.teacher?.user?.name || 'Unassigned';

      days.forEach((day, dayIndex) => {
        for (let periodNumber = 1; periodNumber <= periodsPerDay; periodNumber += 1) {
          const slotKey = `${day}-${periodNumber}`;
          const occupiedTeachers = slotTeacherUsage.get(slotKey) || new Set<string>();

          const preferredTeacherIds = [
            ...(classItem.teacherId ? [classItem.teacherId] : []),
            ...teachers.map((teacher) => teacher.id),
          ];

          const uniqueCandidates = Array.from(new Set(preferredTeacherIds))
            .map((teacherId) => teachers.find((teacher) => teacher.id === teacherId))
            .filter((teacher): teacher is NonNullable<typeof teacher> => Boolean(teacher));

          const sortedCandidates = uniqueCandidates.sort((a, b) => {
            const loadA = teacherLoad.get(a.id) || 0;
            const loadB = teacherLoad.get(b.id) || 0;
            if (loadA !== loadB) return loadA - loadB;
            return a.user.name.localeCompare(b.user.name);
          });

          let assignedTeacher = sortedCandidates.find((candidate) => {
            const load = teacherLoad.get(candidate.id) || 0;
            return !occupiedTeachers.has(candidate.id) && load < teacherHardLimit;
          });

          if (!assignedTeacher) {
            assignedTeacher = sortedCandidates.find((candidate) => !occupiedTeachers.has(candidate.id));
          }

          const chosenSubject = pickSubject(subjectCounts, subjects, periodNumber + dayIndex);
          subjectCounts.set(chosenSubject, (subjectCounts.get(chosenSubject) || 0) + 1);

          const { startTime, endTime } = toPeriodWindow(startHour, periodNumber);

          if (assignedTeacher) {
            teacherLoad.set(assignedTeacher.id, (teacherLoad.get(assignedTeacher.id) || 0) + 1);
            occupiedTeachers.add(assignedTeacher.id);
            slotTeacherUsage.set(slotKey, occupiedTeachers);
          }

          slots.push({
            day,
            periodNumber,
            startTime,
            endTime,
            subject: chosenSubject,
            teacherId: assignedTeacher?.id || null,
            teacherName: assignedTeacher?.user?.name || homeroom,
          });
        }
      });

      schedules.push({
        classId: classItem.id,
        className: classItem.name,
        homeroomTeacher: homeroom,
        slots,
      });
    }

    const workload = teachers.map((teacher) => ({
      teacherId: teacher.id,
      teacherName: teacher.user.name,
      assignedSlots: teacherLoad.get(teacher.id) || 0,
    }));

    const avgWorkload = workload.length > 0
      ? Number((workload.reduce((acc, item) => acc + item.assignedSlots, 0) / workload.length).toFixed(2))
      : 0;

    const variance = workload.length > 0
      ? workload.reduce((acc, item) => acc + (item.assignedSlots - avgWorkload) ** 2, 0) / workload.length
      : 0;

    const stdDeviation = Math.sqrt(variance);
    const normalizedBalanceScore = Math.max(0, Number((100 - stdDeviation * 8).toFixed(2)));

    return res.json({
      message: 'AI-powered timetable generated successfully.',
      generatedAt: new Date().toISOString(),
      settings: {
        days,
        periodsPerDay,
        startHour,
        subjects,
      },
      analytics: {
        classCount: classes.length,
        teacherCount: teachers.length,
        totalSlots,
        averageTeacherWorkload: avgWorkload,
        workloadBalanceScore: normalizedBalanceScore,
      },
      workload,
      classSchedules: schedules,
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Failed to generate timetable.' });
  }
};
