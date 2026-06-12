import { BookingRepository } from '../repositories/booking.repository';
import { AssetRepository } from '../repositories/asset.repository';
import { NotificationService } from './notification.service';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { BookingStatus, AssetStatus, AuditAction, NotificationType } from '@prisma/client';

export class BookingService {
  private bookingRepository = new BookingRepository();
  private assetRepository = new AssetRepository();
  private notificationService = new NotificationService();
  private auditLogService = new AuditLogService();

  async getBookingById(id: string) {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) {
      throw ApiError.notFound('Booking not found');
    }
    return booking;
  }

  async getBookings(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    requesterId?: string;
    status?: BookingStatus;
    assetId?: string;
  }) {
    const data = await this.bookingRepository.findMany(params);
    const total = await this.bookingRepository.count(params);
    return { data, total };
  }

  async createBooking(data: any, requesterId: string) {
    const asset = await this.assetRepository.findById(data.assetId);
    if (!asset || asset.deletedAt || !asset.isActive) {
      throw ApiError.notFound('Asset not found');
    }

    if (asset.status === AssetStatus.RETIRED || asset.status === AssetStatus.LOST) {
      throw ApiError.badRequest('Asset is not available for booking');
    }

    const overlap = await this.bookingRepository.findOverlappingBookings(
      data.assetId,
      data.startDate,
      data.endDate
    );

    if (overlap.length > 0) {
      throw ApiError.conflict('Asset is already booked during this timeframe');
    }

    const booking = await this.bookingRepository.create({
      assetId: data.assetId,
      requesterId,
      purpose: data.purpose,
      startDate: data.startDate,
      endDate: data.endDate,
      status: BookingStatus.PENDING,
    });

    await this.auditLogService.log({
      userId: requesterId,
      assetId: data.assetId,
      action: AuditAction.BOOK,
      entity: 'AssetBooking',
      entityId: booking.id,
      newValues: booking,
    });

    // Notify Admins or Managers (for simplicity, let's create system log or send to specific managers if we know, but here we can notify system/specific user)
    // In production we would query admins/managers, but for now we can log booking request notifications.
    // Let's create a notification for the requester to confirm receipt.
    await this.notificationService.createNotification({
      userId: requesterId,
      type: NotificationType.BOOKING_REQUEST,
      title: 'Booking Request Submitted',
      message: `Your booking request for asset "${asset.name}" is pending approval.`,
      data: { bookingId: booking.id },
    });

    return booking;
  }

  async approveBooking(id: string, approverId: string) {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) {
      throw ApiError.notFound('Booking not found');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw ApiError.badRequest(`Cannot approve a booking that is in status: ${booking.status}`);
    }

    const updatedBooking = await this.bookingRepository.update(id, {
      status: BookingStatus.APPROVED,
      approver: { connect: { id: approverId } },
      approvedAt: new Date(),
    });

    // Update asset status
    await this.assetRepository.update(booking.assetId, {
      status: AssetStatus.BOOKED,
    });

    await this.auditLogService.log({
      userId: approverId,
      assetId: booking.assetId,
      action: AuditAction.APPROVE,
      entity: 'AssetBooking',
      entityId: id,
    });

    // Notify requester
    await this.notificationService.createNotification({
      userId: booking.requesterId,
      type: NotificationType.BOOKING_APPROVED,
      title: 'Booking Request Approved',
      message: `Your booking request for asset "${booking.asset.name}" has been approved!`,
      data: { bookingId: id },
    });

    return updatedBooking;
  }

  async rejectBooking(id: string, rejectionNote: string, approverId: string) {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) {
      throw ApiError.notFound('Booking not found');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw ApiError.badRequest(`Cannot reject a booking that is in status: ${booking.status}`);
    }

    const updatedBooking = await this.bookingRepository.update(id, {
      status: BookingStatus.REJECTED,
      approver: { connect: { id: approverId } },
      rejectedAt: new Date(),
      rejectionNote,
    });

    await this.auditLogService.log({
      userId: approverId,
      assetId: booking.assetId,
      action: AuditAction.REJECT,
      entity: 'AssetBooking',
      entityId: id,
      newValues: { rejectionNote },
    });

    // Notify requester
    await this.notificationService.createNotification({
      userId: booking.requesterId,
      type: NotificationType.BOOKING_REJECTED,
      title: 'Booking Request Rejected',
      message: `Your booking request for asset "${booking.asset.name}" has been rejected. Reason: ${rejectionNote}`,
      data: { bookingId: id, rejectionNote },
    });

    return updatedBooking;
  }

  async cancelBooking(id: string, userId: string, userRole: string) {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) {
      throw ApiError.notFound('Booking not found');
    }

    if (booking.requesterId !== userId && userRole !== 'ADMIN' && userRole !== 'MANAGER') {
      throw ApiError.forbidden('You are not authorized to cancel this booking');
    }

    if (booking.status === BookingStatus.CANCELLED || booking.status === BookingStatus.FULFILLED || booking.status === BookingStatus.REJECTED) {
      throw ApiError.badRequest(`Cannot cancel booking with status: ${booking.status}`);
    }

    const originalStatus = booking.status;

    const updatedBooking = await this.bookingRepository.update(id, {
      status: BookingStatus.CANCELLED,
      cancelledAt: new Date(),
    });

    // If booking was approved (meaning asset was set to BOOKED), revert asset status back to AVAILABLE
    if (originalStatus === BookingStatus.APPROVED) {
      const asset = await this.assetRepository.findById(booking.assetId);
      if (asset && asset.status === AssetStatus.BOOKED) {
        await this.assetRepository.update(booking.assetId, {
          status: AssetStatus.AVAILABLE,
        });
      }
    }

    await this.auditLogService.log({
      userId,
      assetId: booking.assetId,
      action: AuditAction.CANCEL,
      entity: 'AssetBooking',
      entityId: id,
    });

    // Notify requester if cancelled by someone else (e.g. admin)
    if (booking.requesterId !== userId) {
      await this.notificationService.createNotification({
        userId: booking.requesterId,
        type: NotificationType.BOOKING_CANCELLED,
        title: 'Booking Cancelled by Admin',
        message: `Your booking request for asset "${booking.asset.name}" has been cancelled.`,
        data: { bookingId: id },
      });
    }

    return updatedBooking;
  }
}
