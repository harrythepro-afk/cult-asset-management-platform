import { AuditLogRepository } from '../repositories/auditLog.repository';
import { AuditAction } from '@prisma/client';

export class AuditLogService {
  private auditLogRepository = new AuditLogRepository();

  async log(params: {
    userId?: string | null;
    assetId?: string | null;
    action: AuditAction;
    entity: string;
    entityId: string;
    oldValues?: any;
    newValues?: any;
    ipAddress?: string | null;
    userAgent?: string | null;
  }) {
    return this.auditLogRepository.create({
      userId: params.userId || undefined,
      assetId: params.assetId || undefined,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      oldValues: params.oldValues || undefined,
      newValues: params.newValues || undefined,
      ipAddress: params.ipAddress || undefined,
      userAgent: params.userAgent || undefined,
    });
  }

  async getLogs(params: {
    skip: number;
    take: number;
    search?: string;
    entity?: string;
    action?: AuditAction;
    userId?: string;
    assetId?: string;
  }) {
    const data = await this.auditLogRepository.findMany(params);
    const total = await this.auditLogRepository.count(params);
    return { data, total };
  }

  async getLogById(id: string) {
    return this.auditLogRepository.findById(id);
  }
}
