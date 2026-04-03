import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

// --- TEACHER CONTROLLERS ---

// GET /api/teachers
export const getTeachers = async (req: Request, res: Response) => {
  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        user: {
          select: { name: true, email: true, role: true, institutionId: true }
        },
        classes: true
      }
    });

    res.json(teachers);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/teachers/:id
export const getTeacherById = async (req: Request, res: Response) => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id: (req.params.id as string) },
      include: {
        user: {
          select: { name: true, email: true, role: true, institutionId: true }
        },
        classes: true
      }
    });

    if (teacher) {
      res.json(teacher);
    } else {
      res.status(404).json({ message: 'Teacher not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/teachers
export const createTeacher = async (req: Request, res: Response) => {
  const { department, name, email, password, institutionId } = req.body;

  try {
    // Check if user already exists
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Use transaction to create both User and Teacher
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: 'TEACHER',
          institutionId: institutionId || null
        }
      });

      const newTeacher = await tx.teacher.create({
        data: {
          department,
          userId: newUser.id
        },
        include: { user: { select: { name: true, email: true } } }
      });

      return newTeacher;
    });

    res.status(201).json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/teachers/:id
export const updateTeacher = async (req: Request, res: Response) => {
  const { department, name, institutionId } = req.body;

  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id: (req.params.id as string) },
      include: { user: true }
    });

    if (!teacher || !(teacher as any).user) {
      return res.status(404).json({ message: 'Teacher or associated user not found' });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update User info if requested
      if (name || institutionId !== undefined) {
        await tx.user.update({
          where: { id: (teacher as any).userId },
          data: {
            name: name || (teacher as any).user.name,
            institutionId: institutionId !== undefined ? institutionId : (teacher as any).user.institutionId
          }
        });
      }

      // Update Teacher info
      const updatedTeacher = await tx.teacher.update({
        where: { id: (req.params.id as string) },
        data: {
          department: department || teacher.department
        },
        include: { user: { select: { name: true, email: true } } }
      });

      return updatedTeacher;
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/teachers/:id
export const deleteTeacher = async (req: Request, res: Response) => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id: (req.params.id as string) }
    });

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    // Cascade handles deletion of Teacher record automatically when user is deleted
    await prisma.user.delete({
      where: { id: (teacher as any).userId }
    });

    res.json({ message: 'Teacher removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
