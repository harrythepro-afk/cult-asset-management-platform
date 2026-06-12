import { NotificationRepository } from '../repositories/notification.repository';
import { NotificationType } from '@prisma/client';
import { sendToUser } from '../config/socket';

export class NotificationService {
  private notificationRepository = new NotificationRepository();

  async createNotification(params: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: any;
  }) {
    const notification = await this.notificationRepository.create({
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      data: params.data || undefined,
    });

    try {
      sendToUser(params.userId, 'notification', notification);
    } catch (error) {
      // Suppress socket error in test or non-web environments
    }

    return notification;
  }

  async getNotifications(userId: string, skip: number, limit: number) {
    const [data, unreadCount] = await Promise.all([
      this.notificationRepository.findManyByUserId(userId, { skip, take: limit }),
      this.notificationRepository.countUnreadByUserId(userId),
    ]);
    return { data, unreadCount };
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.notificationRepository.findById(id);
    if (!notification || notification.userId !== userId) {
      throw new Error('Notification not found or access denied');
    }
    return this.notificationRepository.markAsRead(id);
  }

  async markAllAsRead(userId: string) {
    return this.notificationRepository.markAllAsRead(userId);
  }

  async deleteNotification(id: string, userId: string) {
    const notification = await this.notificationRepository.findById(id);
    if (!notification || notification.userId !== userId) {
      throw new Error('Notification not found or access denied');
    }
    return this.notificationRepository.delete(id);
  }
}
