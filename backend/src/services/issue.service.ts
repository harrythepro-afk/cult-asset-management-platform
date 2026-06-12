import { IssueRepository } from '../repositories/issue.repository';
import { AssetRepository } from '../repositories/asset.repository';
import { BookingRepository } from '../repositories/booking.repository';
import { NotificationService } from './notification.service';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { IssueStatus, AssetStatus, BookingStatus, AuditAction, NotificationType } from '@prisma/client';

export class IssueService {
  private issueRepository = new IssueRepository();
  private assetRepository = new AssetRepository();
  private bookingRepository = new BookingRepository();
  private notificationService = new NotificationService();
  private auditLogService = new AuditLogService();

  async getIssueById(id: string) {
    const issue = await this.issueRepository.findById(id);
    if (!issue) {
      throw ApiError.notFound('Asset issue record not found');
    }
    return issue;
  }

  async getIssues(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    issuedToId?: string;
    status?: IssueStatus;
    assetId?: string;
  }) {
    const data = await this.issueRepository.findMany(params);
    const total = await this.issueRepository.count(params);
    return { data, total };
  }

  async issueAsset(data: any, operatorId: string) {
    let assetId = data.assetId;
    let issuedToId = data.issuedToId;

    if (data.bookingId) {
      const booking = await this.bookingRepository.findById(data.bookingId);
      if (!booking) {
        throw ApiError.notFound('Booking not found');
      }

      if (booking.status !== BookingStatus.APPROVED) {
        throw ApiError.badRequest(`Cannot fulfill booking in status: ${booking.status}. It must be APPROVED.`);
      }

      assetId = booking.assetId;
      issuedToId = booking.requesterId;

      // Update booking status to FULFILLED
      await this.bookingRepository.update(data.bookingId, {
        status: BookingStatus.FULFILLED,
      });
    }

    const asset = await this.assetRepository.findById(assetId);
    if (!asset || asset.deletedAt || !asset.isActive) {
      throw ApiError.notFound('Asset not found');
    }

    // Asset must be either AVAILABLE or BOOKED (if from booking)
    if (asset.status !== AssetStatus.AVAILABLE && asset.status !== AssetStatus.BOOKED) {
      throw ApiError.badRequest(`Asset is currently in status: ${asset.status} and cannot be issued.`);
    }

    // Create the issue record
    const issue = await this.issueRepository.create({
      assetId,
      issuedToId,
      issuedById: operatorId,
      bookingId: data.bookingId || null,
      status: IssueStatus.ISSUED,
      expectedReturn: data.expectedReturn,
      conditionOnIssue: data.conditionOnIssue,
      notes: data.notes || null,
    });

    // Update asset status to ISSUED
    await this.assetRepository.update(assetId, {
      status: AssetStatus.ISSUED,
      condition: data.conditionOnIssue,
    });

    // Audit Log
    await this.auditLogService.log({
      userId: operatorId,
      assetId,
      action: AuditAction.ISSUE,
      entity: 'AssetIssue',
      entityId: issue.id,
      newValues: issue,
    });

    // Notify the user who received the asset
    await this.notificationService.createNotification({
      userId: issuedToId,
      type: NotificationType.ASSET_ISSUED,
      title: 'Asset Issued To You',
      message: `The asset "${asset.name}" (Tag: ${asset.assetTag}) has been issued to you. Expected return: ${new Date(data.expectedReturn).toLocaleDateString()}.`,
      data: { issueId: issue.id },
    });

    return issue;
  }
}
