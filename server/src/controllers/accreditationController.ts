import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAccreditationStats } from '../services/accreditationService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getAccreditationData = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, status, search } = req.query;

    const where: any = {};
    if (category && category !== 'ALL') where.category = String(category);
    if (status && status !== 'ALL') where.status = String(status);
    if (search) {
      where.OR = [
        { criterionNumber: { contains: String(search) } },
        { title: { contains: String(search) } },
        { requirement: { contains: String(search) } },
      ];
    }

    const criteria = await prisma.accreditationCriterion.findMany({
      where,
      include: {
        responsibleFaculty: { select: { id: true, name: true, designation: true, email: true } },
        evidences: { orderBy: { uploadedAt: 'desc' } },
      },
      orderBy: { criterionNumber: 'asc' },
    });

    const stats = await recalculateAccreditationStats();

    res.json({
      success: true,
      stats,
      data: criteria,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCriterion = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      criterionNumber,
      title,
      category,
      requirement,
      responsibleFacultyId,
      requiredEvidenceCount,
      dueDate,
      remarks,
    } = req.body;

    const criterion = await prisma.accreditationCriterion.create({
      data: {
        criterionNumber,
        title,
        category,
        requirement,
        responsibleFacultyId: responsibleFacultyId || undefined,
        requiredEvidenceCount: Number(requiredEvidenceCount) || 5,
        uploadedEvidenceCount: 0,
        dueDate: new Date(dueDate || new Date(Date.now() + 30 * 86400000)),
        status: 'PENDING',
        completionPercentage: 0,
        remarks,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'ACCREDITATION',
      recordId: criterion.id,
      details: `Added accreditation criterion: ${criterion.criterionNumber} - ${criterion.title}`,
      ipAddress: req.ip,
    });

    await recalculateAccreditationStats();
    await recalculateAllKPIs();
    broadcastDataChange('ACCREDITATION', 'CREATE', criterion);

    res.status(201).json({ success: true, message: 'Criterion created successfully', data: criterion });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCriterion = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const criterion = await prisma.accreditationCriterion.update({
      where: { id },
      data: {
        ...req.body,
        requiredEvidenceCount: req.body.requiredEvidenceCount ? Number(req.body.requiredEvidenceCount) : undefined,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'ACCREDITATION',
      recordId: criterion.id,
      details: `Updated criterion: ${criterion.criterionNumber}`,
      ipAddress: req.ip,
    });

    await recalculateAccreditationStats();
    await recalculateAllKPIs();
    broadcastDataChange('ACCREDITATION', 'UPDATE', criterion);

    res.json({ success: true, message: 'Criterion updated successfully', data: criterion });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const uploadEvidence = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { criterionId, title, documentType, fileUrl } = req.body;

    const evidence = await prisma.accreditationEvidence.create({
      data: {
        criterionId,
        title,
        documentType: documentType || 'PDF',
        fileUrl: fileUrl || '/uploads/evidence-sample.pdf',
        uploadedBy: req.user?.name || 'Faculty Member',
        verified: true,
      },
      include: { criterion: true },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPLOAD',
      module: 'ACCREDITATION',
      recordId: evidence.id,
      details: `Uploaded evidence "${evidence.title}" for criterion ${evidence.criterion.criterionNumber}`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'Accreditation Evidence Uploaded',
      message: `${evidence.uploadedBy} uploaded proof for ${evidence.criterion.criterionNumber}: "${evidence.title}"`,
      category: 'ACCREDITATION',
      type: 'SUCCESS',
    });

    await recalculateAccreditationStats();
    await recalculateAllKPIs();
    broadcastDataChange('ACCREDITATION_EVIDENCE', 'CREATE', evidence);

    res.status(201).json({ success: true, message: 'Evidence uploaded successfully', data: evidence });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteEvidence = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const evidence = await prisma.accreditationEvidence.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'ACCREDITATION',
      recordId: id,
      details: `Removed evidence: ${evidence.title}`,
      ipAddress: req.ip,
    });

    await recalculateAccreditationStats();
    await recalculateAllKPIs();
    broadcastDataChange('ACCREDITATION_EVIDENCE', 'DELETE', { id });

    res.json({ success: true, message: 'Evidence removed successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
