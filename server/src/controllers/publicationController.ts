import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getPublications = async (req: Request, res: Response): Promise<void> => {
  try {
    const { publicationType, indexing, facultyId, year, search } = req.query;

    const where: any = {};
    if (publicationType && publicationType !== 'ALL') where.publicationType = String(publicationType);
    if (indexing && indexing !== 'ALL') where.indexing = String(indexing);
    if (facultyId && facultyId !== 'ALL') where.facultyId = String(facultyId);
    if (year && year !== 'ALL') where.publicationYear = Number(year);

    if (search) {
      where.OR = [
        { paperTitle: { contains: String(search) } },
        { authors: { contains: String(search) } },
        { journalOrConference: { contains: String(search) } },
        { publisher: { contains: String(search) } },
        { doi: { contains: String(search) } },
      ];
    }

    const publications = await prisma.publication.findMany({
      where,
      include: {
        faculty: { select: { id: true, name: true, designation: true } },
        student: { select: { id: true, name: true, rollNumber: true } },
      },
      orderBy: [{ publicationYear: 'desc' }, { createdAt: 'desc' }],
    });

    const totalCitations = publications.reduce((sum, p) => sum + (p.citationCount || 0), 0);
    const scopusCount = publications.filter(p => p.indexing === 'SCOPUS').length;
    const wosCount = publications.filter(p => p.indexing === 'WEB_OF_SCIENCE').length;
    const ieeeCount = publications.filter(p => p.indexing === 'IEEE').length;

    res.json({
      success: true,
      count: publications.length,
      stats: {
        total: publications.length,
        totalCitations,
        scopusCount,
        wosCount,
        ieeeCount,
      },
      data: publications,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPublication = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      paperTitle,
      authors,
      facultyId,
      studentId,
      journalOrConference,
      publicationType,
      publicationYear,
      academicYear,
      doi,
      publisher,
      indexing,
      citationCount,
      publicationUrl,
      documentUrl,
    } = req.body;

    const publication = await prisma.publication.create({
      data: {
        paperTitle,
        authors,
        facultyId: facultyId || undefined,
        studentId: studentId || undefined,
        journalOrConference,
        publicationType: publicationType || 'JOURNAL',
        publicationYear: Number(publicationYear) || new Date().getFullYear(),
        academicYear: academicYear || '2025-26',
        doi,
        publisher,
        indexing: indexing || 'SCOPUS',
        citationCount: Number(citationCount) || 0,
        publicationUrl,
        documentUrl,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'PUBLICATIONS',
      recordId: publication.id,
      details: `Published: "${publication.paperTitle}" in ${publication.journalOrConference}`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'New Research Publication Added',
      message: `"${publication.paperTitle}" published in ${publication.journalOrConference} (${publication.indexing} Indexed)`,
      category: 'PUBLICATION',
      type: 'SUCCESS',
    });

    await recalculateAllKPIs();
    broadcastDataChange('PUBLICATIONS', 'CREATE', publication);

    res.status(201).json({ success: true, message: 'Publication added successfully', data: publication });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updatePublication = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const publication = await prisma.publication.update({
      where: { id },
      data: {
        ...req.body,
        publicationYear: req.body.publicationYear ? Number(req.body.publicationYear) : undefined,
        citationCount: req.body.citationCount !== undefined ? Number(req.body.citationCount) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'PUBLICATIONS',
      recordId: publication.id,
      details: `Updated publication: ${publication.paperTitle}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('PUBLICATIONS', 'UPDATE', publication);

    res.json({ success: true, message: 'Publication updated successfully', data: publication });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deletePublication = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const publication = await prisma.publication.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'PUBLICATIONS',
      recordId: id,
      details: `Deleted publication: ${publication.paperTitle}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('PUBLICATIONS', 'DELETE', { id });

    res.json({ success: true, message: 'Publication deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
