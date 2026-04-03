import { prisma } from '../../config/database';
import { parseExcel } from '../../services/excel.service';
import { calculateCGPA, marksToGrade } from '../../utils/cgpa';

function resolveGradeLetter(marksObtained: number, maxMarks: number, gradeLetter?: string) {
  return gradeLetter || marksToGrade(marksObtained, maxMarks);
}

export async function addGrade(
  data: {
    studentId: string;
    subjectId: string;
    classId: string;
    term: string;
    academicYear: number;
    marksObtained: number;
    maxMarks: number;
    gradeLetter?: string;
  },
  gradedById: string,
  schoolId: string
) {
  // Validate student/class/subject belong to school
  const [student, cls, subject] = await Promise.all([
    prisma.student.findFirst({ where: { id: data.studentId, user: { schoolId } } }),
    prisma.class.findFirst({ where: { id: data.classId, schoolId } }),
    prisma.subject.findFirst({ where: { id: data.subjectId, schoolId } }),
  ]);

  if (!student || !cls || !subject) throw new Error('Unauthorized or invalid data');

  const gradeLetter = resolveGradeLetter(data.marksObtained, data.maxMarks, data.gradeLetter);

  return prisma.grade.upsert({
    where: {
      studentId_subjectId_term_academicYear: {
        studentId: data.studentId,
        subjectId: data.subjectId,
        term: data.term,
        academicYear: data.academicYear,
      },
    },
    update: {
      classId: data.classId,
      marksObtained: data.marksObtained,
      maxMarks: data.maxMarks,
      gradeLetter,
      gradedById,
    },
    create: {
      studentId: data.studentId,
      subjectId: data.subjectId,
      classId: data.classId,
      term: data.term,
      academicYear: data.academicYear,
      marksObtained: data.marksObtained,
      maxMarks: data.maxMarks,
      gradeLetter,
      gradedById,
    },
    include: {
      subject: true,
      student: true,
      class: true,
    },
  });
}

export async function bulkAddGrades(
  data: {
    classId: string;
    subjectId: string;
    term: string;
    academicYear: number;
    records: Array<{ studentId: string; marksObtained: number; maxMarks: number; gradeLetter?: string }>;
  },
  gradedById: string,
  schoolId: string
) {
  // Validate class and subject belong to school
  const [cls, subject] = await Promise.all([
    prisma.class.findFirst({ where: { id: data.classId, schoolId } }),
    prisma.subject.findFirst({ where: { id: data.subjectId, schoolId } }),
  ]);

  if (!cls || !subject) throw new Error('Unauthorized or invalid data');

  return prisma.$transaction(async (tx) =>
    Promise.all(
      data.records.map((record) => {
        const gradeLetter = resolveGradeLetter(record.marksObtained, record.maxMarks, record.gradeLetter);

        return tx.grade.upsert({
          where: {
            studentId_subjectId_term_academicYear: {
              studentId: record.studentId,
              subjectId: data.subjectId,
              term: data.term,
              academicYear: data.academicYear,
            },
          },
          update: {
            classId: data.classId,
            marksObtained: record.marksObtained,
            maxMarks: record.maxMarks,
            gradeLetter,
            gradedById,
          },
          create: {
            studentId: record.studentId,
            subjectId: data.subjectId,
            classId: data.classId,
            term: data.term,
            academicYear: data.academicYear,
            marksObtained: record.marksObtained,
            maxMarks: record.maxMarks,
            gradeLetter,
            gradedById,
          },
        });
      })
    )
  );
}

export async function getStudentGrades(studentId: string, schoolId: string) {
  const grades = await prisma.grade.findMany({
    where: { studentId, student: { user: { schoolId } } },
    include: {
      subject: true,
      class: true,
      student: true,
    },
    orderBy: [{ academicYear: 'desc' }, { createdAt: 'desc' }],
  });

  return {
    grades,
    cgpa: calculateCGPA(
      grades.map((grade) => ({
        gradeLetter: grade.gradeLetter || 'F',
        credits: grade.subject.credits,
      }))
    ),
  };
}

export async function getClassGrades(classId: string, subjectId: string, term: string, academicYear: number, schoolId: string) {
  return prisma.grade.findMany({
    where: { classId, subjectId, term, academicYear, class: { schoolId } },
    include: { student: true, subject: true, class: true },
    orderBy: { student: { firstName: 'asc' } },
  });
}

export async function bulkUploadGradesFromExcel(
  schoolId: string,
  buffer: Buffer,
  classId: string,
  subjectId: string,
  term: string,
  academicYear: number,
  gradedById: string
) {
  const { rows, errors } = parseExcel(
    buffer,
    ['Roll Number', 'Marks Obtained', 'Max Marks'],
    (row) => {
      if (!row['Roll Number'] || row['Marks Obtained'] === '' || row['Max Marks'] === '') {
        return null;
      }

      return {
        rollNumber: String(row['Roll Number']).trim(),
        marksObtained: Number(row['Marks Obtained']),
        maxMarks: Number(row['Max Marks']),
      };
    }
  );

  const students = await prisma.student.findMany({
    where: { classId, user: { schoolId } },
    select: { id: true, rollNumber: true },
  });

  const studentByRoll = new Map(students.map((student) => [student.rollNumber, student.id]));
  const result = { created: 0, failed: errors.length, errors: [...errors] };

  for (const [index, row] of rows.entries()) {
    const studentId = studentByRoll.get(row.rollNumber);
    if (!studentId) {
      result.failed += 1;
      result.errors.push({ row: index + 2, message: `Unknown roll number: ${row.rollNumber}` });
      continue;
    }

    try {
      await addGrade(
        {
          studentId,
          subjectId,
          classId,
          term,
          academicYear,
          marksObtained: row.marksObtained,
          maxMarks: row.maxMarks,
        },
        gradedById,
        schoolId
      );
      result.created += 1;
    } catch (error) {
      result.failed += 1;
      result.errors.push({
        row: index + 2,
        message: error instanceof Error ? error.message : 'Failed to save grade',
      });
    }
  }

  return result;
}
