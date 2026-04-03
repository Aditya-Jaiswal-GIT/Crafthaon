import { prisma } from '../../config/database';

export async function getDashboardStats(schoolId: string) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalStudents, totalTeachers, attendanceRecords, recentAttendance, recentGrades] = await Promise.all([
    prisma.student.count({ where: { user: { schoolId, status: 'ACTIVE' } } }),
    prisma.teacher.count({ where: { user: { schoolId, status: 'ACTIVE' } } }),
    prisma.attendance.findMany({
      where: { class: { schoolId }, date: { gte: monthStart } },
      select: { status: true },
    }),
    prisma.attendance.findMany({
      where: { class: { schoolId } },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { student: true, class: true },
    }),
    prisma.grade.findMany({
      where: { class: { schoolId } },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { student: true, subject: true },
    }),
  ]);

  const presentCount = attendanceRecords.filter((record) => record.status === 'PRESENT').length;
  const avgAttendance = attendanceRecords.length ? Number(((presentCount / attendanceRecords.length) * 100).toFixed(2)) : 0;

  return {
    totalStudents,
    totalTeachers,
    avgAttendance,
    recentActivity: [
      ...recentAttendance.map((record) => ({
        type: 'ATTENDANCE',
        title: `${record.student.firstName} ${record.student.lastName}`,
        subtitle: record.class.name,
        status: record.status,
        createdAt: record.createdAt,
      })),
      ...recentGrades.map((record) => ({
        type: 'GRADE',
        title: `${record.student.firstName} ${record.student.lastName}`,
        subtitle: record.subject.name,
        status: record.gradeLetter,
        createdAt: record.createdAt,
      })),
    ]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10),
  };
}

export async function getPerformanceSummary(schoolId: string, term: string, year: number) {
  const grades = await prisma.grade.findMany({
    where: {
      class: { schoolId },
      term,
      academicYear: year,
    },
    include: {
      student: true,
      subject: true,
    },
  });

  const distribution: Record<string, number> = {
    'A+': 0,
    A: 0,
    'B+': 0,
    B: 0,
    C: 0,
    D: 0,
    F: 0,
  };

  for (const grade of grades) {
    const key = grade.gradeLetter || 'F';
    if (key in distribution) {
      distribution[key] += 1;
    }
  }

  const sorted = [...grades].sort(
    (left, right) => right.marksObtained / right.maxMarks - left.marksObtained / left.maxMarks
  );

  const averageMarks = grades.length
    ? Number(
        (
          grades.reduce((sum, grade) => sum + (grade.marksObtained / grade.maxMarks) * 100, 0) / grades.length
        ).toFixed(2)
      )
    : 0;

  return {
    gradeDistribution: distribution,
    totalGraded: grades.length,
    averageMarks,
    topStudents: sorted.slice(0, 5).map((grade) => ({
      studentId: grade.studentId,
      name: `${grade.student.firstName} ${grade.student.lastName}`,
      subject: grade.subject.name,
      percentage: Number(((grade.marksObtained / grade.maxMarks) * 100).toFixed(2)),
    })),
    bottomStudents: sorted.slice(-5).reverse().map((grade) => ({
      studentId: grade.studentId,
      name: `${grade.student.firstName} ${grade.student.lastName}`,
      subject: grade.subject.name,
      percentage: Number(((grade.marksObtained / grade.maxMarks) * 100).toFixed(2)),
    })),
  };
}
