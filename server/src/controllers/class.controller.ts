import { Request, Response } from 'express';
import prisma from '../config/prisma.js';

// --- CLASS CONTROLLERS ---

// GET /api/classes
export const getClasses = async (req: Request, res: Response) => {
  try {
    const institutionId = req.query.institutionId as string | undefined;
    const whereClause = institutionId ? { institutionId } : {};

    const classes = await prisma.class.findMany({
      where: whereClause,
      include: {
        teacher: {
          include: { user: { select: { name: true, email: true } } }
        },
        _count: {
          select: { students: true }
        }
      }
    });

    res.json(classes);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/classes/:id
export const getClassById = async (req: Request, res: Response) => {
  try {
    const classData = await prisma.class.findUnique({
      where: { id: (req.params.id as string) },
      include: {
        teacher: {
          include: { user: { select: { name: true, email: true } } }
        },
        students: {
          include: { user: { select: { name: true, email: true } } }
        }
      }
    });

    if (classData) {
      res.json(classData);
    } else {
      res.status(404).json({ message: 'Class not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/classes
export const createClass = async (req: Request, res: Response) => {
  const { name, institutionId, teacherId } = req.body;

  try {
    if (!name || !institutionId) {
      return res.status(400).json({ message: 'Missing required class name or institutionId' });
    }

    const newClass = await prisma.class.create({
      data: {
        name,
        institutionId,
        teacherId: teacherId || null
      }
    });

    res.status(201).json(newClass);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/classes/:id
export const updateClass = async (req: Request, res: Response) => {
  const { name, teacherId } = req.body;

  try {
    const classData = await prisma.class.findUnique({ where: { id: (req.params.id as string) } });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const updatedClass = await prisma.class.update({
      where: { id: (req.params.id as string) },
      data: {
        name: name || classData.name,
        teacherId: teacherId !== undefined ? teacherId : classData.teacherId
      }
    });

    res.json(updatedClass);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/classes/:id
export const deleteClass = async (req: Request, res: Response) => {
  try {
    const classData = await prisma.class.findUnique({ where: { id: (req.params.id as string) } });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    await prisma.class.delete({
      where: { id: (req.params.id as string) }
    });

    res.json({ message: 'Class removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// --- LOGIC ASSIGNMENTS ---

// POST /api/classes/:id/assign-teacher
export const assignTeacherToClass = async (req: Request, res: Response) => {
  const { teacherId } = req.body;

  try {
    if (!teacherId) {
      return res.status(400).json({ message: 'teacherId field is required' });
    }

    const updatedClass = await prisma.class.update({
      where: { id: (req.params.id as string) },
      data: { teacherId },
      include: { teacher: { include: { user: { select: { name: true } } } } }
    });

    res.json(updatedClass);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/classes/:id/assign-student
export const assignStudentToClass = async (req: Request, res: Response) => {
  const { studentId } = req.body;

  try {
    if (!studentId) {
      return res.status(400).json({ message: 'studentId field is required' });
    }

    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: { classId: (req.params.id as string) },
      include: { user: { select: { name: true } }, class: true }
    });

    res.json(updatedStudent);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
