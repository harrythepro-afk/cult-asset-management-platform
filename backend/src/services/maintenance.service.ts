import { MaintenanceRepository } from '../repositories/maintenance.repository';
import { AssetRepository } from '../repositories/asset.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { MaintenanceStatus, AssetStatus, AuditAction } from '@prisma/client';

export class MaintenanceService {
  private maintenanceRepository = new MaintenanceRepository();
  private assetRepository = new AssetRepository();
  private auditLogService = new AuditLogService();

  async getMaintenanceById(id: string) {
    const record = await this.maintenanceRepository.findById(id);
    if (!record) {
      throw ApiError.notFound('Maintenance record not found');
    }
    return record;
  }

  async getMaintenanceRecords(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    assetId?: string;
    status?: MaintenanceStatus;
  }) {
    const data = await this.maintenanceRepository.findMany(params);
    const total = await this.maintenanceRepository.count(params);
    return { data, total };
  }

  async scheduleMaintenance(data: any, operatorId: string) {
    const asset = await this.assetRepository.findById(data.assetId);
    if (!asset || asset.deletedAt || !asset.isActive) {
      throw ApiError.notFound('Asset not found');
    }

    if (asset.status === AssetStatus.ISSUED) {
      throw ApiError.badRequest('Cannot schedule maintenance for an asset that is currently issued');
    }

    const record = await this.maintenanceRepository.create({
      assetId: data.assetId,
      title: data.title,
      description: data.description || null,
      status: data.status || MaintenanceStatus.SCHEDULED,
      scheduledDate: data.scheduledDate,
      cost: data.cost ? new Prisma.Decimal(data.cost) : null,
      vendor: data.vendor || null,
      notes: data.notes || null,
    });

    // If status is IN_PROGRESS, set asset status to UNDER_MAINTENANCE immediately
    if (record.status === MaintenanceStatus.IN_PROGRESS || record.status === MaintenanceStatus.SCHEDULED) {
      await this.assetRepository.update(data.assetId, {
        status: AssetStatus.UNDER_MAINTENANCE,
      });
    }

    await this.auditLogService.log({
      userId: operatorId,
      assetId: data.assetId,
      action: AuditAction.MAINTENANCE,
      entity: 'AssetMaintenance',
      entityId: record.id,
      newValues: record,
    });

    return record;
  }

  async updateMaintenance(id: string, data: any, operatorId: string) {
    const record = await this.maintenanceRepository.findById(id);
    if (!record) {
      throw ApiError.notFound('Maintenance record not found');
    }

    const updateData: any = {
      ...(data.title ? { title: data.title } : {}),
      description: data.description !== undefined ? data.description : undefined,
      status: data.status !== undefined ? data.status : undefined,
      scheduledDate: data.scheduledDate !== undefined ? data.scheduledDate : undefined,
      completedDate: data.completedDate !== undefined ? data.completedDate : undefined,
      cost: data.cost !== undefined ? (data.cost ? new Prisma.Decimal(data.cost) : null) : undefined,
      vendor: data.vendor !== undefined ? data.vendor : undefined,
      notes: data.notes !== undefined ? data.notes : undefined,
    };

    if (data.status === MaintenanceStatus.COMPLETED && !data.completedDate) {
      updateData.completedDate = new Date();
    }

    const updated = await this.maintenanceRepository.update(id, updateData);

    // Manage asset status transitions
    if (updated.status === MaintenanceStatus.COMPLETED || updated.status === MaintenanceStatus.CANCELLED) {
      const asset = await this.assetRepository.findById(record.assetId);
      if (asset && asset.status === AssetStatus.UNDER_MAINTENANCE) {
        await this.assetRepository.update(record.assetId, {
          status: AssetStatus.AVAILABLE,
        });
      }
    } else if (updated.status === MaintenanceStatus.IN_PROGRESS || updated.status === MaintenanceStatus.SCHEDULED) {
      await this.assetRepository.update(record.assetId, {
        status: AssetStatus.UNDER_MAINTENANCE,
      });
    }

    await this.auditLogService.log({
      userId: operatorId,
      assetId: record.assetId,
      action: AuditAction.MAINTENANCE,
      entity: 'AssetMaintenance',
      entityId: id,
      oldValues: record,
      newValues: updated,
    });

    return updated;
  }

  async deleteMaintenance(id: string, operatorId: string) {
    const record = await this.maintenanceRepository.findById(id);
    if (!record) {
      throw ApiError.notFound('Maintenance record not found');
    }

    await this.maintenanceRepository.delete(id);

    // Revert asset status if it was under maintenance
    const asset = await this.assetRepository.findById(record.assetId);
    if (asset && asset.status === AssetStatus.UNDER_MAINTENANCE) {
      // Check if there are other active maintenance records
      const otherActive = await this.maintenanceRepository.findMany({
        skip: 0,
        take: 1,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        assetId: record.assetId,
        status: MaintenanceStatus.IN_PROGRESS,
      });
      if (otherActive.length === 0) {
        await this.assetRepository.update(record.assetId, {
          status: AssetStatus.AVAILABLE,
        });
      }
    }

    await this.auditLogService.log({
      userId: operatorId,
      assetId: record.assetId,
      action: AuditAction.DELETE,
      entity: 'AssetMaintenance',
      entityId: id,
    });
  }
}

import { Prisma } from '@prisma/client';
