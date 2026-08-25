import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';
import { broadcastDataChange } from '../services/socketService';
import { recalculateAllKPIs } from '../services/kpiService';

export const getStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { year, semester, section, batch, placementStatus, internshipStatus, search } = req.query;

    const where: any = {};
    if (year && year !== 'ALL') where.year = Number(year);
    if (semester && semester !== 'ALL') where.semester = Number(semester);
    if (section && section !== 'ALL') where.section = String(section);
    if (batch && batch !== 'ALL') where.batch = String(batch);
    if (placementStatus && placementStatus !== 'ALL') where.placementStatus = String(placementStatus);
    if (internshipStatus && internshipStatus !== 'ALL') where.internshipStatus = String(internshipStatus);

    if (search) {
      where.OR = [
        { name: { contains: String(search) } },
        { rollNumber: { contains: String(search) } },
        { email: { contains: String(search) } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        _count: {
          select: {
            achievements: true,
            placements: true,
          },
        },
        placements: { select: { companyName: true, packageLpa: true, jobRole: true } },
      },
      orderBy: [{ year: 'desc' }, { rollNumber: 'asc' }],
    });

    res.json({ success: true, count: students.length, data: students });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        achievements: { orderBy: { date: 'desc' } },
        placements: true,
        publications: true,
      },
    });

    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    res.json({ success: true, data: student });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStudent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      studentId,
      rollNumber,
      name,
      email,
      phone,
      year,
      semester,
      section,
      batch,
      cgpa,
      attendancePct,
      internshipStatus,
      placementStatus,
    } = req.body;

    const student = await prisma.student.create({
      data: {
        studentId: studentId || `STU-${Date.now().toString().slice(-5)}`,
        rollNumber: rollNumber.toUpperCase(),
        name,
        email: email.toLowerCase(),
        phone,
        year: Number(year),
        semester: Number(semester),
        section: section || 'A',
        batch: batch || '2022-2026',
        cgpa: Number(cgpa) || 0.0,
        attendancePct: Number(attendancePct) || 85.0,
        internshipStatus: internshipStatus || 'NOT_STARTED',
        placementStatus: placementStatus || 'NOT_PLACED',
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'CREATE',
      module: 'STUDENTS',
      recordId: student.id,
      details: `Enrolled student: ${student.name} (${student.rollNumber})`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('STUDENTS', 'CREATE', student);

    res.status(201).json({ success: true, message: 'Student enrolled successfully', data: student });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateStudent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await prisma.student.update({
      where: { id },
      data: {
        ...req.body,
        year: req.body.year ? Number(req.body.year) : undefined,
        semester: req.body.semester ? Number(req.body.semester) : undefined,
        cgpa: req.body.cgpa ? Number(req.body.cgpa) : undefined,
        attendancePct: req.body.attendancePct ? Number(req.body.attendancePct) : undefined,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPDATE',
      module: 'STUDENTS',
      recordId: student.id,
      details: `Updated student: ${student.name} (${student.rollNumber})`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('STUDENTS', 'UPDATE', student);

    res.json({ success: true, message: 'Student updated successfully', data: student });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteStudent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await prisma.student.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'DELETE',
      module: 'STUDENTS',
      recordId: id,
      details: `Deleted student: ${student.name} (${student.rollNumber})`,
      ipAddress: req.ip,
    });

    await recalculateAllKPIs();
    broadcastDataChange('STUDENTS', 'DELETE', { id });

    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
