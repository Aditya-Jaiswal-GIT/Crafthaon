import { prisma } from '../../config/database';
import { generateReportCardPDF, ReportCardData } from '../../services/pdf.service';
import { calculateCGPA } from '../../utils/cgpa';

export async function getStudentReportCard(
  studentId: string,
  schoolId: string,
  term: string,
  academicYear: number
): Promise<Buffer> {
  const student = await prisma.student.findFirst({
    where: { id: studentId, user: { schoolId } },
    include: {
      user: { include: { school: true } },
      class: true,
    },
  });

  if (!student) {
    throw new Error('STUDENT_NOT_FOUND');
  }

  const [grades, attendance] = await Promise.all([
    prisma.grade.findMany({
      where: { studentId, term, academicYear },
      include: { subject: true },
      orderBy: { subject: { name: 'asc' } },
    }),
    prisma.attendance.findMany({
      where: {
        studentId,
        date: {
          gte: new Date(academicYear, 0, 1),
          lte: new Date(academicYear, 11, 31),
        },
      },
    }),
  ]);

  const present = attendance.filter((record) => record.status === 'PRESENT').length;
  const total = attendance.length;

  const reportCard: ReportCardData = {
    studentName: `${student.firstName} ${student.lastName}`,
    rollNumber: student.rollNumber || 'N/A',
    className: student.class?.name || 'Unassigned',
    schoolName: student.user.school.name,
    academicYear,
    term,
    grades: grades.map((grade) => ({
      subject: grade.subject.name,
      marks: grade.marksObtained,
      maxMarks: grade.maxMarks,
      grade: grade.gradeLetter || 'F',
      credits: grade.subject.credits,
    })),
    cgpa: calculateCGPA(
      grades.map((grade) => ({
        gradeLetter: grade.gradeLetter || 'F',
        credits: grade.subject.credits,
      }))
    ),
    attendance: {
      present,
      total,
      percentage: total ? Number(((present / total) * 100).toFixed(2)) : 0,
    },
  };

  return generateReportCardPDF(reportCard);
}
