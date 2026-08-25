import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getFacultyActivities = async (req: Request, res: Response): Promise<void> => {
  try {
    const { facultyId, type, academicYear, status, search } = req.query;

    const where: any = {};
    if (facultyId && facultyId !== 'ALL') where.facultyId = String(facultyId);
    if (type && type !== 'ALL') where.type = String(type);
    if (academicYear && academicYear !== 'ALL') where.academicYear = String(academicYear);
    if (status && status !== 'ALL') where.status = String(status);
    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { organization: { contains: String(search) } },
        { venue: { contains: String(search) } },
        { faculty: { name: { contains: String(search) } } },
      ];
    }

    const activities = await prisma.facultyActivity.findMany({
      where,
      include: {
        faculty: { select: { id: true, name: true, designation: true, email: true } },
      },
      orderBy: { startDate: 'desc' },
    });

    res.json({ success: true, count: activities.length, data: activities });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFacultyActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      facultyId,
      title,
      type,
      role,
      organization,
      venue,
      startDate,
      endDate,
      academicYear,
      semester,
      certificateUrl,
      description,
      status,
    } = req.body;

    const activity = await prisma.facultyActivity.create({
      data: {
        facultyId,
        title,
        type,
        role,
        organization,
        venue,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        academicYear: academicYear || '2025-26',
        semester,
        certificateUrl,
        description,
        status: status || 'COMPLETED',
      },
      include: {
        faculty: { select: { name: true } },
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'FACULTY_ACTIVITY',
      recordId: activity.id,
      details: `Logged faculty activity "${activity.title}" for ${activity.faculty.name}`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'New Faculty Activity Logged',
      message: `${activity.faculty.name} recorded ${activity.type.replace('_', ' ')}: "${activity.title}"`,
      category: 'SYSTEM',
      type: 'INFO',
    });

    await recalculateAllKPIs();
    broadcastDataChange('FACULTY_ACTIVITY', 'CREATE', activity);

    res.status(201).json({ success: true, message: 'Activity logged successfully', data: activity });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFacultyActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const activity = await prisma.facultyActivity.update({
      where: { id },
      data: {
        ...req.body,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
      },
      include: { faculty: { select: { name: true } } },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'FACULTY_ACTIVITY',
      recordId: activity.id,
      details: `Updated faculty activity: ${activity.title}`,
      ipAddress: req.ip,
    });

    broadcastDataChange('FACULTY_ACTIVITY', 'UPDATE', activity);
    res.json({ success: true, message: 'Activity updated successfully', data: activity });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteFacultyActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const activity = await prisma.facultyActivity.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'FACULTY_ACTIVITY',
      recordId: id,
      details: `Deleted faculty activity: ${activity.title}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('FACULTY_ACTIVITY', 'DELETE', { id });

    res.json({ success: true, message: 'Activity deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
