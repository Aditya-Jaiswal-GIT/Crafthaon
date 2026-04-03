import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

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
