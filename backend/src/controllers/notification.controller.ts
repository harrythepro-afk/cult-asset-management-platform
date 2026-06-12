import { Response } from 'express';
import { NotificationService } from '../services/notification.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams } from '../utils/helpers';

export class NotificationController {
  private notificationService = new NotificationService();

  getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const { page, limit, skip } = parsePaginationParams(req.query as any);

    const { data, unreadCount } = await this.notificationService.getNotifications(
      userId,
      skip,
      limit
    );

    return res.status(200).json({
      success: true,
      message: 'Notifications retrieved successfully',
      data,
      meta: {
        page,
        limit,
        unreadCount,
      },
    });
  });

  markAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const notification = await this.notificationService.markAsRead(req.params.id, userId);
    return ApiResponse.success(res, notification, 'Notification marked as read');
  });

  markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    await this.notificationService.markAllAsRead(userId);
    return ApiResponse.success(res, null, 'All notifications marked as read');
  });

  deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    await this.notificationService.deleteNotification(req.params.id, userId);
    return ApiResponse.noContent(res);
  });
}
