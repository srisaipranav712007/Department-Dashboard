import { prisma } from '../config/prisma';
import { broadcastEvent } from './socketService';

export interface LogAuditParams {
  userId?: string;
  userName?: string;
  role?: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'UPLOAD' | 'STATUS_CHANGE';
  module: string;
  recordId?: string;
  details?: string;
  ipAddress?: string;
}

export const logAudit = async (params: LogAuditParams) => {
  try {
    const audit = await prisma.auditLog.create({
      data: {
        userId: params.userId,
        userName: params.userName || 'System',
        role: params.role || 'ADMIN_HOD',
        action: params.action,
        module: params.module,
        recordId: params.recordId,
        details: params.details,
        ipAddress: params.ipAddress || '127.0.0.1',
      },
    });

    broadcastEvent('audit_logged', audit);
    return audit;
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};
