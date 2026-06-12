import { ReturnRepository } from '../repositories/return.repository';
import { IssueRepository } from '../repositories/issue.repository';
import { AssetRepository } from '../repositories/asset.repository';
import { NotificationService } from './notification.service';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { IssueStatus, AssetStatus, AuditAction, NotificationType } from '@prisma/client';

export class ReturnService {
  private returnRepository = new ReturnRepository();
  private issueRepository = new IssueRepository();
  private assetRepository = new AssetRepository();
  private notificationService = new NotificationService();
  private auditLogService = new AuditLogService();

  async getReturnById(id: string) {
    const returnRecord = await this.returnRepository.findById(id);
    if (!returnRecord) {
      throw ApiError.notFound('Return record not found');
    }
    return returnRecord;
  }

  async getReturns(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }) {
    const data = await this.returnRepository.findMany(params);
    const total = await this.returnRepository.count(params);
    return { data, total };
  }

  async returnAsset(issueId: string, data: any, processedById: string) {
    const issue = await this.issueRepository.findById(issueId);
    if (!issue) {
      throw ApiError.notFound('Asset issue record not found');
    }

    if (issue.status === IssueStatus.RETURNED) {
      throw ApiError.badRequest('Asset has already been returned');
    }

    // Create return record
    const returnRecord = await this.returnRepository.create({
      issueId,
      conditionOnReturn: data.conditionOnReturn,
      processedById,
      notes: data.notes || null,
    });

    // Update issue status
    await this.issueRepository.update(issueId, {
      status: IssueStatus.RETURNED,
    });

    // Update asset status and condition
    await this.assetRepository.update(issue.assetId, {
      status: AssetStatus.AVAILABLE,
      condition: data.conditionOnReturn,
    });

    // Audit log
    await this.auditLogService.log({
      userId: processedById,
      assetId: issue.assetId,
      action: AuditAction.RETURN,
      entity: 'AssetReturn',
      entityId: returnRecord.id,
      newValues: returnRecord,
    });

    // Notify the user who returned the asset
    await this.notificationService.createNotification({
      userId: issue.issuedToId,
      type: NotificationType.ASSET_RETURNED,
      title: 'Asset Return Processed',
      message: `The return of asset "${issue.asset.name}" has been processed. Condition on return: ${data.conditionOnReturn}.`,
      data: { returnId: returnRecord.id },
    });

    return returnRecord;
  }
}
