import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getLaboratories = async (req: Request, res: Response): Promise<void> => {
  try {
    const labs = await prisma.laboratory.findMany({
      include: {
        responsibleFaculty: { select: { id: true, name: true, designation: true, email: true } },
        usages: {
          take: 5,
          orderBy: { scheduledDate: 'desc' },
          include: { faculty: { select: { name: true } } },
        },
        maintenances: {
          orderBy: { reportedDate: 'desc' },
        },
      },
      orderBy: { labCode: 'asc' },
    });

    const enrichedLabs = labs.map(lab => {
      const totalUsedHours = lab.usages.reduce((sum, u) => sum + (u.actualHoursUsed || 0), 0);
      const availableHours = (lab.availableHoursPerWeek || 40) * 16;
      const utilPct = availableHours > 0
        ? Math.min(100, Math.round((totalUsedHours / availableHours) * 100 * 10) / 10)
        : 75;

      const openIssues = lab.maintenances.filter(m => m.status !== 'RESOLVED');

      return {
        ...lab,
        totalUsedHours,
        availableHours,
        utilizationPercentage: utilPct,
        openIssuesCount: openIssues.length,
      };
    });

    // Find most and least used
    const sortedByUtil = [...enrichedLabs].sort((a, b) => b.utilizationPercentage - a.utilizationPercentage);
    const mostUsedLab = sortedByUtil[0]?.labName || 'N/A';
    const leastUsedLab = sortedByUtil[sortedByUtil.length - 1]?.labName || 'N/A';

    const overallAvgUtil = enrichedLabs.length > 0
      ? Math.round(
          (enrichedLabs.reduce((sum, l) => sum + l.utilizationPercentage, 0) / enrichedLabs.length) * 10
        ) / 10
      : 75;

    res.json({
      success: true,
      count: labs.length,
      stats: {
        totalLabs: labs.length,
        averageUtilization: overallAvgUtil,
        mostUsedLab,
        leastUsedLab,
        activeMaintenanceAlerts: labs.reduce((sum, l) => sum + l.maintenances.filter(m => m.status !== 'RESOLVED').length, 0),
      },
      data: enrichedLabs,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createLab = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { labCode, labName, location, capacity, totalWorkstations, availableHoursPerWeek, responsibleFacultyId, equipmentList, status } = req.body;

    const lab = await prisma.laboratory.create({
      data: {
        labCode,
        labName,
        location,
        capacity: Number(capacity) || 60,
        totalWorkstations: Number(totalWorkstations) || 60,
        availableHoursPerWeek: Number(availableHoursPerWeek) || 40,
        responsibleFacultyId: responsibleFacultyId || undefined,
        equipmentList,
        status: status || 'OPERATIONAL',
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'LABS',
      recordId: lab.id,
      details: `Created laboratory: ${lab.labName} (${lab.labCode})`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('LABORATORIES', 'CREATE', lab);

    res.status(201).json({ success: true, message: 'Laboratory created successfully', data: lab });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateLab = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const lab = await prisma.laboratory.update({
      where: { id },
      data: {
        ...req.body,
        capacity: req.body.capacity ? Number(req.body.capacity) : undefined,
        totalWorkstations: req.body.totalWorkstations ? Number(req.body.totalWorkstations) : undefined,
        availableHoursPerWeek: req.body.availableHoursPerWeek ? Number(req.body.availableHoursPerWeek) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'LABS',
      recordId: lab.id,
      details: `Updated lab: ${lab.labName}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('LABORATORIES', 'UPDATE', lab);

    res.json({ success: true, message: 'Laboratory updated successfully', data: lab });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const logLabUsage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { labId, facultyId, subjectName, studentBatch, scheduledDate, startTime, endTime, actualHoursUsed, academicYear, remarks } = req.body;

    const usage = await prisma.labUsage.create({
      data: {
        labId,
        facultyId: facultyId || undefined,
        subjectName,
        studentBatch,
        scheduledDate: new Date(scheduledDate || new Date()),
        startTime,
        endTime,
        actualHoursUsed: Number(actualHoursUsed) || 3.0,
        academicYear: academicYear || '2025-26',
        remarks,
      },
      include: { lab: true },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'LAB_USAGE',
      recordId: usage.id,
      details: `Recorded lab session in ${usage.lab.labName} for ${usage.subjectName} (${usage.actualHoursUsed}h)`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('LAB_USAGE', 'CREATE', usage);

    res.status(201).json({ success: true, message: 'Lab usage logged successfully', data: usage });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const reportLabMaintenance = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { labId, issueTitle, description, reportedBy, priority } = req.body;

    const ticket = await prisma.labMaintenance.create({
      data: {
        labId,
        issueTitle,
        description,
        reportedBy: reportedBy || req.user?.name || 'Faculty Member',
        priority: priority || 'MEDIUM',
        status: 'OPEN',
      },
      include: { lab: true },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'LABS',
      recordId: ticket.id,
      details: `Reported lab maintenance issue: ${ticket.issueTitle} for ${ticket.lab.labName}`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'Lab Maintenance Alert',
      message: `New ${ticket.priority} issue logged for ${ticket.lab.labName}: "${ticket.issueTitle}"`,
      category: 'MAINTENANCE',
      type: ticket.priority === 'CRITICAL' || ticket.priority === 'HIGH' ? 'DANGER' : 'WARNING',
    });

    broadcastDataChange('LAB_MAINTENANCE', 'CREATE', ticket);

    res.status(201).json({ success: true, message: 'Maintenance issue reported', data: ticket });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateLabMaintenance = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    const ticket = await prisma.labMaintenance.update({
      where: { id },
      data: {
        status,
        resolvedDate: status === 'RESOLVED' ? new Date() : undefined,
      },
      include: { lab: true },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'LABS',
      recordId: ticket.id,
      details: `Updated maintenance ticket status to ${ticket.status} for ${ticket.lab.labName}`,
      ipAddress: req.ip,
    });

    broadcastDataChange('LAB_MAINTENANCE', 'UPDATE', ticket);
    res.json({ success: true, message: 'Ticket updated successfully', data: ticket });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
