import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import fs from 'fs';
import path from 'path';

interface TranscriptUploadRequest extends Request {
  file?: Express.Multer.File;
}

const transcriptRoot = path.resolve(process.cwd(), 'uploads', 'transcripts');

const ensureStudentTranscriptDir = (studentId: string) => {
  const dir = path.join(transcriptRoot, studentId);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const sanitizeFileName = (fileName: string) => path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');

// --- STUDENT CONTROLLERS ---

// GET /api/students
export const getStudents = async (req: Request, res: Response) => {
  try {
    const classId = req.query.classId as string | undefined;
    const whereClause = classId ? { classId } : {};

    const students = await prisma.student.findMany({
      where: whereClause,
      include: {
        user: {
          select: { name: true, email: true, role: true, institutionId: true }
        },
        class: true
      }
    });

    res.json(students);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id
export const getStudentById = async (req: Request, res: Response) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: (req.params.id as string) },
      include: {
        user: {
          select: { name: true, email: true, role: true, institutionId: true }
        },
        class: true
      }
    });

    if (student) {
      res.json(student);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id/profile
// Returns student details, attendance history, grade summary, and subject performance chart data.
export const getStudentProfile = async (req: Request, res: Response) => {
  try {
    const studentId = String(req.params.id || '').trim();
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: { select: { name: true, email: true, role: true, institutionId: true } },
        class: { select: { id: true, name: true } },
      },
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const attendances = await prisma.attendance.findMany({
      where: { studentId },
      include: { class: { select: { id: true, name: true } } },
      orderBy: { date: 'desc' },
      take: 120,
    });

    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: { class: { select: { id: true, name: true } } },
      orderBy: [{ createdAt: 'desc' }, { subject: 'asc' }],
    });

    const presentOrLate = attendances.filter((item) => item.status === 'PRESENT' || item.status === 'LATE').length;
    const attendanceRate = attendances.length > 0 ? Number(((presentOrLate / attendances.length) * 100).toFixed(2)) : 0;

    const avgPercentage = grades.length > 0
      ? Number((grades.reduce((acc, item) => acc + item.score, 0) / grades.length).toFixed(2))
      : 0;
    const gpa = Number(Math.min(4, (avgPercentage / 100) * 4).toFixed(2));

    const subjectMap = new Map<string, { sum: number; count: number }>();
    grades.forEach((grade) => {
      const current = subjectMap.get(grade.subject) || { sum: 0, count: 0 };
      current.sum += grade.score;
      current.count += 1;
      subjectMap.set(grade.subject, current);
    });

    const subjectPerformance = Array.from(subjectMap.entries())
      .map(([subject, value]) => ({
        subject,
        averageScore: Number((value.sum / value.count).toFixed(2)),
      }))
      .sort((a, b) => a.subject.localeCompare(b.subject));

    res.json({
      student,
      attendance: {
        rate: attendanceRate,
        totalRecords: attendances.length,
        history: attendances,
      },
      performance: {
        averagePercentage: avgPercentage,
        gpa,
        totalGrades: grades.length,
        grades,
        subjectPerformance,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/students
export const createStudent = async (req: Request, res: Response) => {
  const { rollNumber, name, email, password, institutionId, classId } = req.body;

  try {
    // Check if user already exists
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if rollNumber already exists
    const studentExists = await prisma.student.findUnique({ where: { rollNumber } });
    if (studentExists) {
      return res.status(400).json({ message: 'Student with this roll number already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Use transaction to create both User and Student
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: 'STUDENT',
          institutionId: institutionId || null
        }
      });

      const newStudent = await tx.student.create({
        data: {
          rollNumber,
          userId: newUser.id,
          classId: classId || null
        },
        include: { user: { select: { name: true, email: true } } }
      });

      return newStudent;
    });

    res.status(201).json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/students/:id
export const updateStudent = async (req: Request, res: Response) => {
  const { rollNumber, classId, name, institutionId } = req.body;

  try {
    const student = await prisma.student.findUnique({
      where: { id: (req.params.id as string) },
      include: { user: true }
    });

    if (!student || !(student as any).user) {
      return res.status(404).json({ message: 'Student or associated user not found' });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update User info if requested
      if (name || institutionId !== undefined) {
        await tx.user.update({
          where: { id: (student as any).userId },
          data: {
            name: name || (student as any).user.name,
            institutionId: institutionId !== undefined ? institutionId : (student as any).user.institutionId
          }
        });
      }

      // Update Student info
      const updatedStudent = await tx.student.update({
        where: { id: (req.params.id as string) },
        data: {
          rollNumber: rollNumber || student.rollNumber,
          classId: classId !== undefined ? classId : student.classId
        },
        include: { user: { select: { name: true, email: true } } }
      });

      return updatedStudent;
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/students/:id
export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: (req.params.id as string) }
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Because of onDelete: Cascade in prisma, deleting the User will delete the Student automatically (or vice versa depending on setup).
    // Specifically, Student -> User has onDelete: Cascade, meaning if User dies, Student dies.
    // So we just delete the User.
    await prisma.user.delete({
      where: { id: (student as any).userId }
    });

    res.json({ message: 'Student removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/students/:id/transcripts
// Upload transcript document for a student
export const uploadStudentTranscript = async (req: TranscriptUploadRequest, res: Response) => {
  try {
    const studentId = String(req.params.id || '').trim();
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No transcript file uploaded' });
    }

    const dir = ensureStudentTranscriptDir(studentId);
    const safeName = `${Date.now()}_${sanitizeFileName(req.file.originalname)}`;
    const filePath = path.join(dir, safeName);

    fs.writeFileSync(filePath, req.file.buffer);

    res.status(201).json({
      message: 'Transcript uploaded successfully',
      file: {
        name: safeName,
        originalName: req.file.originalname,
        size: req.file.size,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id/transcripts
// List transcript documents for a student
export const listStudentTranscripts = async (req: Request, res: Response) => {
  try {
    const studentId = String(req.params.id || '').trim();
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const dir = ensureStudentTranscriptDir(studentId);
    const files = fs.readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const filePath = path.join(dir, entry.name);
        const stat = fs.statSync(filePath);
        return {
          name: entry.name,
          size: stat.size,
          uploadedAt: stat.mtime.toISOString(),
        };
      })
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

    res.json(files);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/students/:id/transcripts/:fileName
// Download transcript document for a student
export const downloadStudentTranscript = async (req: Request, res: Response) => {
  try {
    const studentId = String(req.params.id || '').trim();
    const fileName = sanitizeFileName(String(req.params.fileName || ''));

    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!fileName) {
      return res.status(400).json({ message: 'Invalid file name' });
    }

    const filePath = path.join(transcriptRoot, studentId, fileName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Transcript file not found' });
    }

    res.download(filePath, fileName);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
