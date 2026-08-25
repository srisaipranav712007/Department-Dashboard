import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { recalculateAllKPIs } from '../services/kpiService';
import { broadcastDataChange } from '../services/socketService';

export const getKPIs = async (req: Request, res: Response): Promise<void> => {
  try {
    const academicYear = (req.query.academicYear as string) || '2025-26';
    const stats = await recalculateAllKPIs(academicYear);

    res.json({
      success: true,
      overallScore: stats.overallKpiScore,
      data: stats.kpis,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateKPITarget = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { targetValue, weight, responsibleFacultyId } = req.body;

    const kpi = await prisma.kPI.update({
      where: { id },
      data: {
        targetValue: targetValue !== undefined ? Number(targetValue) : undefined,
        weight: weight !== undefined ? Number(weight) : undefined,
        responsibleFacultyId: responsibleFacultyId || undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'KPIS',
      recordId: kpi.id,
      details: `Updated target for KPI ${kpi.name} to ${kpi.targetValue} ${kpi.unit}`,
      ipAddress: req.ip,
    });

    const updatedStats = await recalculateAllKPIs();
    broadcastDataChange('KPIS', 'UPDATE', updatedStats);

    res.json({ success: true, message: 'KPI updated successfully', data: kpi });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const forceRecalculateKPIs = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const stats = await recalculateAllKPIs();
    res.json({ success: true, message: 'KPIs recalculated successfully', data: stats });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
