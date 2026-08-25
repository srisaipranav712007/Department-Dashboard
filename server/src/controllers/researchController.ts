import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getResearchProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, fundingAgency, domain, search } = req.query;

    const where: any = {};
    if (status && status !== 'ALL') where.status = String(status);
    if (fundingAgency && fundingAgency !== 'ALL') where.fundingAgency = String(fundingAgency);
    if (domain && domain !== 'ALL') where.domain = String(domain);

    if (search) {
      where.OR = [
        { projectTitle: { contains: String(search) } },
        { coPiNames: { contains: String(search) } },
        { fundingAgency: { contains: String(search) } },
        { domain: { contains: String(search) } },
        { piFaculty: { name: { contains: String(search) } } },
      ];
    }

    const projects = await prisma.researchProject.findMany({
      where,
      include: {
        piFaculty: { select: { id: true, name: true, designation: true, specialization: true } },
      },
      orderBy: { startDate: 'desc' },
    });

    const totalFunding = projects.reduce((sum, p) => sum + (p.grantAmount || 0), 0);
    const activeCount = projects.filter(p => p.status === 'ACTIVE').length;
    const completedCount = projects.filter(p => p.status === 'COMPLETED').length;

    res.json({
      success: true,
      count: projects.length,
      stats: {
        totalProjects: projects.length,
        activeProjects: activeCount,
        completedProjects: completedCount,
        totalFundingLakhs: Math.round(totalFunding * 10) / 10,
      },
      data: projects,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createResearchProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      projectTitle,
      piFacultyId,
      coPiNames,
      domain,
      fundingAgency,
      grantAmount,
      startDate,
      endDate,
      academicYear,
      status,
      description,
      documentUrl,
    } = req.body;

    const project = await prisma.researchProject.create({
      data: {
        projectTitle,
        piFacultyId,
        coPiNames,
        domain,
        fundingAgency,
        grantAmount: Number(grantAmount) || 0,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        academicYear: academicYear || '2025-26',
        status: status || 'ACTIVE',
        description,
        documentUrl,
      },
      include: {
        piFaculty: { select: { name: true } },
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'RESEARCH',
      recordId: project.id,
      details: `Created research project: "${project.projectTitle}" (₹${project.grantAmount} Lakhs by ${project.fundingAgency})`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'New Sponsored Research Grant!',
      message: `"${project.projectTitle}" sanctioned by ${project.fundingAgency} with ₹${project.grantAmount} Lakhs (PI: ${project.piFaculty.name})`,
      category: 'RESEARCH',
      type: 'SUCCESS',
    });

    await recalculateAllKPIs();
    broadcastDataChange('RESEARCH', 'CREATE', project);

    res.status(201).json({ success: true, message: 'Research project created successfully', data: project });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateResearchProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await prisma.researchProject.update({
      where: { id },
      data: {
        ...req.body,
        grantAmount: req.body.grantAmount ? Number(req.body.grantAmount) : undefined,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'RESEARCH',
      recordId: project.id,
      details: `Updated research project: ${project.projectTitle}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('RESEARCH', 'UPDATE', project);

    res.json({ success: true, message: 'Research project updated successfully', data: project });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteResearchProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await prisma.researchProject.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'RESEARCH',
      recordId: id,
      details: `Deleted research project: ${project.projectTitle}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('RESEARCH', 'DELETE', { id });

    res.json({ success: true, message: 'Research project deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
