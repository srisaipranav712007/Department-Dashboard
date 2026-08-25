import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getAchievements = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, level, position, academicYear, search } = req.query;

    const where: any = {};
    if (category && category !== 'ALL') where.category = String(category);
    if (level && level !== 'ALL') where.level = String(level);
    if (position && position !== 'ALL') where.position = String(position);
    if (academicYear && academicYear !== 'ALL') where.academicYear = String(academicYear);

    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { eventName: { contains: String(search) } },
        { organization: { contains: String(search) } },
        { student: { name: { contains: String(search) } } },
        { student: { rollNumber: { contains: String(search) } } },
      ];
    }

    const achievements = await prisma.achievement.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            rollNumber: true,
            year: true,
            semester: true,
            section: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    // Tier counts
    const firstPositions = achievements.filter(a => a.position === 'FIRST').length;
    const secondPositions = achievements.filter(a => a.position === 'SECOND').length;
    const thirdPositions = achievements.filter(a => a.position === 'THIRD').length;
    const nationalLevel = achievements.filter(a => a.level === 'NATIONAL').length;
    const internationalLevel = achievements.filter(a => a.level === 'INTERNATIONAL').length;

    res.json({
      success: true,
      count: achievements.length,
      stats: {
        total: achievements.length,
        firstPositions,
        secondPositions,
        thirdPositions,
        nationalLevel,
        internationalLevel,
      },
      data: achievements,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAchievement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      studentId,
      title,
      category,
      eventName,
      date,
      level,
      position,
      organization,
      certificateUrl,
      description,
      academicYear,
    } = req.body;

    const achievement = await prisma.achievement.create({
      data: {
        studentId,
        title,
        category,
        eventName,
        date: new Date(date),
        level,
        position,
        organization,
        certificateUrl,
        description,
        academicYear: academicYear || '2025-26',
        verified: true,
      },
      include: {
        student: { select: { name: true, rollNumber: true } },
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'ACHIEVEMENTS',
      recordId: achievement.id,
      details: `Added achievement "${achievement.title}" for ${achievement.student.name}`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'New Student Achievement!',
      message: `${achievement.student.name} secured ${achievement.position} place in ${achievement.eventName} (${achievement.level})`,
      category: 'ACHIEVEMENT',
      type: 'SUCCESS',
    });

    await recalculateAllKPIs();
    broadcastDataChange('ACHIEVEMENTS', 'CREATE', achievement);

    res.status(201).json({ success: true, message: 'Achievement recorded successfully', data: achievement });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateAchievement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const achievement = await prisma.achievement.update({
      where: { id },
      data: {
        ...req.body,
        date: req.body.date ? new Date(req.body.date) : undefined,
      },
      include: { student: { select: { name: true } } },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'ACHIEVEMENTS',
      recordId: achievement.id,
      details: `Updated achievement: ${achievement.title}`,
      ipAddress: req.ip,
    });

    broadcastDataChange('ACHIEVEMENTS', 'UPDATE', achievement);
    res.json({ success: true, message: 'Achievement updated successfully', data: achievement });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteAchievement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const achievement = await prisma.achievement.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'ACHIEVEMENTS',
      recordId: id,
      details: `Deleted achievement: ${achievement.title}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('ACHIEVEMENTS', 'DELETE', { id });

    res.json({ success: true, message: 'Achievement deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
