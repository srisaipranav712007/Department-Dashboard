import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getPlacements = async (req: Request, res: Response): Promise<void> => {
  try {
    const { company, packageMin, packageMax, academicYear, search } = req.query;

    const where: any = {};
    if (company && company !== 'ALL') where.companyName = String(company);
    if (academicYear && academicYear !== 'ALL') where.academicYear = String(academicYear);
    if (packageMin) where.packageLpa = { ...where.packageLpa, gte: Number(packageMin) };
    if (packageMax) where.packageLpa = { ...where.packageLpa, lte: Number(packageMax) };

    if (search) {
      where.OR = [
        { companyName: { contains: String(search) } },
        { jobRole: { contains: String(search) } },
        { student: { name: { contains: String(search) } } },
        { student: { rollNumber: { contains: String(search) } } },
      ];
    }

    const placements = await prisma.placement.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            rollNumber: true,
            year: true,
            semester: true,
            cgpa: true,
            section: true,
          },
        },
      },
      orderBy: { packageLpa: 'desc' },
    });

    const eligibleStudents = await prisma.student.count({
      where: { year: { in: [3, 4] }, placementStatus: { not: 'NOT_ELIGIBLE' } },
    });
    const totalPlaced = placements.length;
    const placementPct = eligibleStudents > 0
      ? Math.min(100, Math.round((totalPlaced / eligibleStudents) * 100 * 10) / 10)
      : 0;

    const highestPkg = placements.length > 0 ? Math.max(...placements.map(p => p.packageLpa)) : 0;
    const lowestPkg = placements.length > 0 ? Math.min(...placements.map(p => p.packageLpa)) : 0;
    const avgPkg = placements.length > 0
      ? Math.round((placements.reduce((sum, p) => sum + p.packageLpa, 0) / placements.length) * 10) / 10
      : 0;

    res.json({
      success: true,
      count: placements.length,
      stats: {
        totalOffers: placements.length,
        eligibleStudents,
        placedStudents: totalPlaced,
        placementPercentage: placementPct,
        highestPackageLpa: highestPkg,
        lowestPackageLpa: lowestPkg,
        averagePackageLpa: avgPkg,
      },
      data: placements,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPlacement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      studentId,
      companyName,
      jobRole,
      packageLpa,
      placementDate,
      academicYear,
      offerLetterUrl,
      isInternshipIncluded,
    } = req.body;

    const placement = await prisma.placement.create({
      data: {
        studentId,
        companyName,
        jobRole,
        packageLpa: Number(packageLpa),
        placementDate: new Date(placementDate),
        academicYear: academicYear || '2025-26',
        offerLetterUrl,
        isInternshipIncluded: Boolean(isInternshipIncluded),
      },
      include: {
        student: { select: { name: true, rollNumber: true } },
      },
    });

    // Update student placementStatus to PLACED
    await prisma.student.update({
      where: { id: studentId },
      data: { placementStatus: 'PLACED' },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'PLACEMENTS',
      recordId: placement.id,
      details: `Recorded placement for ${placement.student.name} at ${placement.companyName} (${placement.packageLpa} LPA)`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: '🎉 New Campus Placement Offer!',
      message: `${placement.student.name} placed at ${placement.companyName} as ${placement.jobRole} with ₹${placement.packageLpa} LPA package`,
      category: 'PLACEMENT',
      type: 'SUCCESS',
    });

    await recalculateAllKPIs();
    broadcastDataChange('PLACEMENTS', 'CREATE', placement);

    res.status(201).json({ success: true, message: 'Placement recorded successfully', data: placement });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updatePlacement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const placement = await prisma.placement.update({
      where: { id },
      data: {
        ...req.body,
        packageLpa: req.body.packageLpa ? Number(req.body.packageLpa) : undefined,
        placementDate: req.body.placementDate ? new Date(req.body.placementDate) : undefined,
      },
      include: { student: { select: { name: true } } },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'PLACEMENTS',
      recordId: placement.id,
      details: `Updated placement record for ${placement.student.name}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('PLACEMENTS', 'UPDATE', placement);

    res.json({ success: true, message: 'Placement updated successfully', data: placement });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deletePlacement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const placement = await prisma.placement.delete({
      where: { id },
      include: { student: true },
    });

    // Check if student has remaining placements
    const remaining = await prisma.placement.count({ where: { studentId: placement.studentId } });
    if (remaining === 0) {
      await prisma.student.update({
        where: { id: placement.studentId },
        data: { placementStatus: 'NOT_PLACED' },
      });
    }

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'PLACEMENTS',
      recordId: id,
      details: `Deleted placement for ${placement.student.name} at ${placement.companyName}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('PLACEMENTS', 'DELETE', { id });

    res.json({ success: true, message: 'Placement deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
