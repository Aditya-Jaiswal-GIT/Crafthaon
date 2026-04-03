import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import prisma from '../config/prisma.js';

interface GradeInputRecord {
  studentId: string;
  score: number;
}

function clampScore(score: number) {
  if (Number.isNaN(score)) return 0;
  return Math.max(0, Math.min(100, score));
}

function calculateMetrics(scores: number[]) {
  if (scores.length === 0) {
    return {
      percentage: 0,
      gpa: 0,
      letterGrade: 'N/A',
    };
  }

  const percentage = Number((scores.reduce((acc, score) => acc + score, 0) / scores.length).toFixed(2));
  const gpa = Number(Math.min(4, (percentage / 100) * 4).toFixed(2));

  let letterGrade = 'F';
  if (percentage >= 90) letterGrade = 'A+';
  else if (percentage >= 80) letterGrade = 'A';
  else if (percentage >= 70) letterGrade = 'B';
  else if (percentage >= 60) letterGrade = 'C';
  else if (percentage >= 50) letterGrade = 'D';

  return { percentage, gpa, letterGrade };
}

// POST /api/grades/bulk
// Payload: { classId: string, subject: string, records: [{ studentId: string, score: number }] }
export const bulkUpsertGrades = async (req: Request, res: Response) => {
  const classId = String(req.body.classId || '').trim();
  const subject = String(req.body.subject || '').trim();
  const records = Array.isArray(req.body.records) ? req.body.records : [];

  try {
    if (!classId || !subject || records.length === 0) {
      return res.status(400).json({ message: 'classId, subject and records are required.' });
    }

    const classData = await prisma.class.findUnique({ where: { id: classId } });
    if (!classData) {
      return res.status(404).json({ message: 'Class not found.' });
    }

    const normalizedRecords = Array.from(
      new Map(
        records
          .filter((record: any) => record?.studentId && record?.score !== undefined && record?.score !== null)
          .map((record: { studentId: string; score: number }) => [
            String(record.studentId),
            {
              studentId: String(record.studentId),
              score: clampScore(Number(record.score)),
            },
          ])
      ).values()
    ) as GradeInputRecord[];

    if (normalizedRecords.length === 0) {
      return res.status(400).json({ message: 'At least one valid grade record is required.' });
    }

    const studentIds = normalizedRecords.map((record) => record.studentId);
    const classStudents = await prisma.student.findMany({
      where: { id: { in: studentIds }, classId },
      select: { id: true },
    });

    if (classStudents.length !== studentIds.length) {
      const validStudentIds = new Set(classStudents.map((student) => student.id));
      const invalidStudentIds = studentIds.filter((studentId) => !validStudentIds.has(studentId));
      return res.status(400).json({
        message: 'One or more students are not assigned to this class.',
        invalidStudentIds,
      });
    }

    const now = new Date();
    const results = await prisma.$transaction(async (tx) => {
      const ops = normalizedRecords.map(async (record) => {
        const existing = await tx.grade.findFirst({
          where: {
            studentId: record.studentId,
            classId,
            subject,
          },
        });

        if (existing) {
          return tx.grade.update({
            where: { id: existing.id },
            data: { score: record.score },
          });
        }

        return tx.grade.create({
          data: {
            studentId: record.studentId,
            classId,
            subject,
            score: record.score,
            createdAt: now,
          },
        });
      });

      return Promise.all(ops);
    });

    res.json({
      message: `${results.length} grade records saved for ${subject}.`,
      count: results.length,
      subject,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/grades/class/:classId/analytics?subject=Mathematics
// Returns percentages and GPA computed from selected scope (subject-only when provided, otherwise all subjects).
export const getClassGradeAnalytics = async (req: Request, res: Response) => {
  const classId = String(req.params.classId || '').trim();
  const subject = (req.query.subject as string | undefined)?.trim();

  try {
    const classData = await prisma.class.findUnique({ where: { id: classId } });
    if (!classData) {
      return res.status(404).json({ message: 'Class not found.' });
    }

    const classStudents = await prisma.student.findMany({
      where: { classId },
      orderBy: { rollNumber: 'asc' },
    });

    const userIds = classStudents.map((student) => student.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true },
    });
    const userMap = new Map(users.map((user) => [user.id, user]));

    const grades = await prisma.grade.findMany({
      where: {
        classId,
        ...(subject ? { subject } : {}),
      },
      orderBy: [{ studentId: 'asc' }, { subject: 'asc' }],
    });

    const byStudent = new Map<string, { subject: string; score: number }[]>();
    grades.forEach((grade) => {
      const current = byStudent.get(grade.studentId) || [];
      current.push({ subject: grade.subject, score: grade.score });
      byStudent.set(grade.studentId, current);
    });

    const studentAnalytics = classStudents.map((student) => {
      const studentScores = byStudent.get(student.id) || [];
      const metrics = calculateMetrics(studentScores.map((entry) => entry.score));
      const user = userMap.get(student.userId);

      return {
        studentId: student.id,
        name: user?.name || 'Unknown Student',
        email: user?.email || '',
        rollNumber: student.rollNumber,
        scores: studentScores,
        subjectScore: subject ? (studentScores[0]?.score ?? null) : null,
        percentage: metrics.percentage,
        gpa: metrics.gpa,
        letterGrade: metrics.letterGrade,
      };
    });

    const classMetrics = calculateMetrics(studentAnalytics.map((item) => item.percentage));

    res.json({
      classId,
      className: classData.name,
      subject: subject || null,
      students: studentAnalytics,
      classAveragePercentage: classMetrics.percentage,
      classAverageGpa: classMetrics.gpa,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/grades/student/:studentId
export const getStudentGrades = async (req: Request, res: Response) => {
  const studentId = String(req.params.studentId || '').trim();
  const classId = (req.query.classId as string | undefined)?.trim();

  try {
    const grades = await prisma.grade.findMany({
      where: {
        studentId,
        ...(classId ? { classId } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { subject: 'asc' }],
    });

    const classIds = Array.from(new Set(grades.map((grade) => grade.classId)));
    const classRows = await prisma.class.findMany({
      where: { id: { in: classIds } },
      select: { id: true, name: true },
    });
    const classMap = new Map(classRows.map((row) => [row.id, row.name]));

    const metrics = calculateMetrics(grades.map((grade) => grade.score));

    res.json({
      studentId,
      grades: grades.map((grade) => ({
        ...grade,
        className: classMap.get(grade.classId) || grade.classId,
      })),
      percentage: metrics.percentage,
      gpa: metrics.gpa,
      letterGrade: metrics.letterGrade,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/grades/report-card/:studentId
export const generateStudentReportCardPDF = async (req: Request, res: Response) => {
  const studentId = String(req.params.studentId || '').trim();
  const classId = (req.query.classId as string | undefined)?.trim();

  try {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const studentUser = await prisma.user.findUnique({
      where: { id: student.userId },
      select: { name: true, email: true },
    });

    if (!studentUser) {
      return res.status(404).json({ message: 'Student user profile not found.' });
    }

    const grades = await prisma.grade.findMany({
      where: {
        studentId,
        ...(classId ? { classId } : {}),
      },
      orderBy: [{ classId: 'asc' }, { subject: 'asc' }],
    });

    const classIds = Array.from(
      new Set([
        ...(student.classId ? [student.classId] : []),
        ...grades.map((grade) => grade.classId),
      ])
    );
    const classRows = await prisma.class.findMany({
      where: { id: { in: classIds } },
      select: { id: true, name: true },
    });
    const classMap = new Map(classRows.map((row) => [row.id, row.name]));

    const metrics = calculateMetrics(grades.map((grade) => grade.score));
    const safeName = studentUser.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="report_card_${safeName}.pdf"`);

    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    doc.pipe(res);

    doc.fontSize(20).text('Student Report Card', { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(11);
    doc.text(`Student: ${studentUser.name}`);
    doc.text(`Email: ${studentUser.email}`);
    doc.text(`Roll Number: ${student.rollNumber}`);
    doc.text(`Class: ${student.classId ? classMap.get(student.classId) || student.classId : 'Unassigned'}`);
    doc.moveDown(1);

    doc.fontSize(13).text('Performance Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11);
    doc.text(`Overall Percentage: ${metrics.percentage}%`);
    doc.text(`GPA (4.0 scale): ${metrics.gpa}`);
    doc.text(`Letter Grade: ${metrics.letterGrade}`);
    doc.moveDown(1);

    doc.fontSize(13).text('Subject Scores', { underline: true });
    doc.moveDown(0.75);

    const startX = 48;
    const col1 = startX;
    const col2 = 300;
    const col3 = 430;

    doc.font('Helvetica-Bold');
    doc.text('Subject', col1, doc.y);
    doc.text('Class', col2, doc.y - 13);
    doc.text('Score', col3, doc.y - 13);
    doc.moveDown(0.4);
    doc.font('Helvetica');

    if (grades.length === 0) {
      doc.text('No grade records found for this student.', { align: 'left' });
    } else {
      grades.forEach((grade) => {
        const y = doc.y;
        doc.text(grade.subject, col1, y);
        doc.text(classMap.get(grade.classId) || grade.classId, col2, y);
        doc.text(`${grade.score.toFixed(2)}%`, col3, y);
        doc.moveDown(0.45);

        if (doc.y > 750) {
          doc.addPage();
        }
      });
    }

    doc.moveDown(1.5);
    doc.fontSize(9).fillColor('gray').text(`Generated on ${new Date().toLocaleString()}`, { align: 'right' });

    doc.end();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
