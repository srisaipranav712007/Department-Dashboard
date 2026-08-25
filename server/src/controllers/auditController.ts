import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

export const getAuditLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const { module, action, role, search } = req.query;

    const where: any = {};
    if (module && module !== 'ALL') where.module = String(module);
    if (action && action !== 'ALL') where.action = String(action);
    if (role && role !== 'ALL') where.role = String(role);

    if (search) {
      where.OR = [
        { userName: { contains: String(search) } },
        { details: { contains: String(search) } },
        { module: { contains: String(search) } },
      ];
    }

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 100,
    });

    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
