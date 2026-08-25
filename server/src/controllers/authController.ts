import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { signToken } from '../config/jwt';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  role: z.enum(['ADMIN_HOD', 'FACULTY', 'MANAGEMENT', 'STUDENT']).default('FACULTY'),
  department: z.string().default('Computer Science & Mathematics'),
  phone: z.string().optional(),
});

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
      include: { faculty: true },
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name,
      department: user.department,
    });

    await logAudit({
      userId: user.id,
      userName: user.name,
      role: user.role,
      action: 'LOGIN',
      module: 'AUTH',
      details: `User ${user.email} logged in successfully`,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        avatar: user.avatar,
        faculty: user.faculty,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Login failed' });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    });

    if (existing) {
      res.status(400).json({ success: false, message: 'User already exists with this email' });
      return;
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);
    const user = await prisma.user.create({
      data: {
        email: validated.email.toLowerCase(),
        passwordHash,
        name: validated.name,
        role: validated.role,
        department: validated.department,
        phone: validated.phone,
      },
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name,
      department: user.department,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Registration failed' });
  }
};

export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        faculty: {
          include: {
            activities: { take: 5, orderBy: { startDate: 'desc' } },
            publications: { take: 5, orderBy: { publicationYear: 'desc' } },
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        avatar: user.avatar,
        phone: user.phone,
        faculty: user.faculty,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const switchRoleDemo = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { role } = req.body;
    if (!['ADMIN_HOD', 'FACULTY', 'MANAGEMENT', 'STUDENT'].includes(role)) {
      res.status(400).json({ success: false, message: 'Invalid role requested' });
      return;
    }

    // Find sample user matching this role or create a token with this role
    let user = await prisma.user.findFirst({
      where: { role },
      include: { faculty: true },
    });

    if (!user) {
      user = await prisma.user.findFirst({ include: { faculty: true } });
    }

    if (!user) {
      res.status(404).json({ success: false, message: 'No user found for role' });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: role as any,
      name: user.name,
      department: user.department,
    });

    res.json({
      success: true,
      message: `Switched role to ${role}`,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role,
        department: user.department,
        avatar: user.avatar,
        faculty: user.faculty,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const listUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        phone: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, users });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
