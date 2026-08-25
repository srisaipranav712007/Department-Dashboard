import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';

export const getFacultyList = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, designation, specialization } = req.query;

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search) } },
        { email: { contains: String(search) } },
        { specialization: { contains: String(search) } },
      ];
    }
    if (designation && designation !== 'ALL') {
      where.designation = String(designation);
    }
    if (specialization && specialization !== 'ALL') {
      where.specialization = { contains: String(specialization) };
    }

    const faculty = await prisma.faculty.findMany({
      where,
      include: {
        _count: {
          select: {
            activities: true,
            publications: true,
            researchProjects: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({ success: true, count: faculty.length, data: faculty });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFacultyById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const faculty = await prisma.faculty.findUnique({
      where: { id },
      include: {
        activities: { orderBy: { startDate: 'desc' } },
        publications: { orderBy: { publicationYear: 'desc' } },
        researchProjects: { orderBy: { startDate: 'desc' } },
        laboratories: true,
      },
    });

    if (!faculty) {
      res.status(404).json({ success: false, message: 'Faculty member not found' });
      return;
    }

    res.json({ success: true, data: faculty });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFaculty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      facultyId,
      name,
      designation,
      qualification,
      specialization,
      email,
      phone,
      joiningDate,
      experienceYears,
      bio,
      officeRoom,
    } = req.body;

    const faculty = await prisma.faculty.create({
      data: {
        facultyId: facultyId || `FAC-CSM-${Date.now().toString().slice(-4)}`,
        name,
        designation,
        qualification,
        specialization,
        email: email.toLowerCase(),
        phone,
        joiningDate: new Date(joiningDate || new Date()),
        experienceYears: Number(experienceYears) || 0,
        bio,
        officeRoom,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'FACULTY',
      recordId: faculty.id,
      details: `Added new faculty: ${faculty.name} (${faculty.designation})`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('FACULTY', 'CREATE', faculty);

    res.status(201).json({ success: true, message: 'Faculty created successfully', data: faculty });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFaculty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const faculty = await prisma.faculty.update({
      where: { id },
      data: {
        ...req.body,
        experienceYears: req.body.experienceYears ? Number(req.body.experienceYears) : undefined,
        joiningDate: req.body.joiningDate ? new Date(req.body.joiningDate) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'FACULTY',
      recordId: faculty.id,
      details: `Updated faculty: ${faculty.name}`,
      ipAddress: req.ip,
    });

    broadcastDataChange('FACULTY', 'UPDATE', faculty);
    res.json({ success: true, message: 'Faculty updated successfully', data: faculty });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteFaculty = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const faculty = await prisma.faculty.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'FACULTY',
      recordId: id,
      details: `Deleted faculty: ${faculty.name}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('FACULTY', 'DELETE', { id });

    res.json({ success: true, message: 'Faculty deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
