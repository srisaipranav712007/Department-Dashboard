import { prisma } from '../config/prisma';
import { broadcastEvent } from './socketService';

export interface CreateNotificationParams {
  userId?: string;
  title: string;
  message: string;
  category: 'ACHIEVEMENT' | 'PUBLICATION' | 'PLACEMENT' | 'EVENT' | 'ACCREDITATION' | 'KPI_ALERT' | 'MAINTENANCE' | 'RESEARCH' | 'SYSTEM';
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'DANGER';
  linkUrl?: string;
}

export const createNotification = async (params: CreateNotificationParams) => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: params.userId,
        title: params.title,
        message: params.message,
        category: params.category,
        type: params.type || 'INFO',
        linkUrl: params.linkUrl,
        read: false,
      },
    });

    broadcastEvent('notification_created', notification);
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};
