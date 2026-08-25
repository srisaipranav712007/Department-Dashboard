import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';
import { createNotification } from '../services/notificationService';

export const getEvents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { eventType, status, academicYear, search } = req.query;

    const where: any = {};
    if (eventType && eventType !== 'ALL') where.eventType = String(eventType);
    if (status && status !== 'ALL') where.status = String(status);
    if (academicYear && academicYear !== 'ALL') where.academicYear = String(academicYear);

    if (search) {
      where.OR = [
        { eventName: { contains: String(search) } },
        { venue: { contains: String(search) } },
        { organizer: { contains: String(search) } },
        { facultyCoordinator: { name: { contains: String(search) } } },
      ];
    }

    const events = await prisma.departmentEvent.findMany({
      where,
      include: {
        facultyCoordinator: { select: { id: true, name: true, designation: true } },
      },
      orderBy: { startDate: 'desc' },
    });

    const now = new Date();
    const upcoming = events.filter(e => new Date(e.startDate) >= now);
    const completed = events.filter(e => new Date(e.startDate) < now);
    const totalParticipants = events.reduce((sum, e) => sum + (e.participantsCount || 0), 0);
    const totalExternal = events.reduce((sum, e) => sum + (e.externalParticipants || 0), 0);

    res.json({
      success: true,
      count: events.length,
      stats: {
        totalEvents: events.length,
        upcomingCount: upcoming.length,
        completedCount: completed.length,
        totalParticipants,
        externalParticipants: totalExternal,
      },
      data: events,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      eventName,
      eventType,
      startDate,
      endDate,
      venue,
      organizer,
      facultyCoordinatorId,
      studentCoordinator,
      participantsCount,
      externalParticipants,
      description,
      outcome,
      coverImageUrl,
      documentsUrl,
      academicYear,
      status,
    } = req.body;

    const event = await prisma.departmentEvent.create({
      data: {
        eventName,
        eventType: eventType || 'WORKSHOP',
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        venue,
        organizer: organizer || 'CSM Department',
        facultyCoordinatorId: facultyCoordinatorId || undefined,
        studentCoordinator,
        participantsCount: Number(participantsCount) || 0,
        externalParticipants: Number(externalParticipants) || 0,
        description,
        outcome,
        coverImageUrl,
        documentsUrl,
        academicYear: academicYear || '2025-26',
        status: status || 'COMPLETED',
      },
      include: { facultyCoordinator: { select: { name: true } } },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'EVENTS',
      recordId: event.id,
      details: `Organized event: ${event.eventName} (${event.eventType})`,
      ipAddress: req.ip,
    });

    await createNotification({
      title: 'New Department Event Scheduled',
      message: `${event.eventName} (${event.eventType}) on ${new Date(event.startDate).toLocaleDateString()} at ${event.venue}`,
      category: 'EVENT',
      type: 'INFO',
    });

    await recalculateAllKPIs();
    broadcastDataChange('EVENTS', 'CREATE', event);

    res.status(201).json({ success: true, message: 'Event created successfully', data: event });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const event = await prisma.departmentEvent.update({
      where: { id },
      data: {
        ...req.body,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
        participantsCount: req.body.participantsCount ? Number(req.body.participantsCount) : undefined,
        externalParticipants: req.body.externalParticipants ? Number(req.body.externalParticipants) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'EVENTS',
      recordId: event.id,
      details: `Updated event: ${event.eventName}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('EVENTS', 'UPDATE', event);

    res.json({ success: true, message: 'Event updated successfully', data: event });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const event = await prisma.departmentEvent.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'EVENTS',
      recordId: id,
      details: `Deleted event: ${event.eventName}`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('EVENTS', 'DELETE', { id });

    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
