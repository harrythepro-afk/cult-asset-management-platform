import { AssetRepository } from '../repositories/asset.repository';
import { QRService } from './qr.service';
import { AuditLogService } from './auditLog.service';
import { generateAssetTag } from '../utils/helpers';
import { AssetStatus, AssetCondition, AuditAction, Prisma } from '@prisma/client';
import { ApiError } from '../utils/apiError';

export class AssetService {
  private assetRepository = new AssetRepository();
  private qrService = new QRService();
  private auditLogService = new AuditLogService();

  async getAssetById(id: string) {
    const asset = await this.assetRepository.findById(id);
    if (!asset || asset.deletedAt) {
      throw ApiError.notFound('Asset not found');
    }
    return asset;
  }

  async getAssetByTag(tag: string) {
    const asset = await this.assetRepository.findByAssetTag(tag);
    if (!asset || asset.deletedAt) {
      throw ApiError.notFound('Asset not found');
    }
    return asset;
  }

  async getAssets(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    categoryId?: string;
    status?: AssetStatus;
    condition?: AssetCondition;
  }) {
    const data = await this.assetRepository.findMany(params);
    const total = await this.assetRepository.count(params);
    return { data, total };
  }

  async createAsset(data: any, operatorId: string) {
    const assetTag = data.assetTag || generateAssetTag();

    // Check for duplicate tag
    const existingTag = await this.assetRepository.findByAssetTag(assetTag);
    if (existingTag) {
      throw ApiError.conflict(`Asset tag ${assetTag} already exists`);
    }

    // Check for duplicate serial number
    if (data.serialNumber) {
      const existingSerial = await this.assetRepository.findBySerialNumber(data.serialNumber);
      if (existingSerial) {
        throw ApiError.conflict(`Serial number ${data.serialNumber} already exists`);
      }
    }

    const qrCode = await this.qrService.generateDataURI(assetTag);

    const assetInput: Prisma.AssetCreateInput = {
      name: data.name,
      description: data.description || null,
      assetTag,
      serialNumber: data.serialNumber || null,
      qrCode,
      status: data.status || AssetStatus.AVAILABLE,
      condition: data.condition || AssetCondition.NEW,
      purchaseDate: data.purchaseDate || null,
      purchaseCost: data.purchaseCost !== undefined ? new Prisma.Decimal(data.purchaseCost) : null,
      warrantyExpiry: data.warrantyExpiry || null,
      imageUrl: data.imageUrl || null,
      notes: data.notes || null,
      category: { connect: { id: data.categoryId } },
      ...(data.locationId ? { location: { connect: { id: data.locationId } } } : {}),
      ...(data.vendorId ? { vendor: { connect: { id: data.vendorId } } } : {}),
    };

    const asset = await this.assetRepository.create(assetInput);

    await this.auditLogService.log({
      userId: operatorId,
      assetId: asset.id,
      action: AuditAction.CREATE,
      entity: 'Asset',
      entityId: asset.id,
      newValues: asset,
    });

    return asset;
  }

  async updateAsset(id: string, data: any, operatorId: string) {
    const existingAsset = await this.assetRepository.findById(id);
    if (!existingAsset || existingAsset.deletedAt) {
      throw ApiError.notFound('Asset not found');
    }

    if (data.serialNumber && data.serialNumber !== existingAsset.serialNumber) {
      const existingSerial = await this.assetRepository.findBySerialNumber(data.serialNumber);
      if (existingSerial) {
        throw ApiError.conflict(`Serial number ${data.serialNumber} already exists`);
      }
    }

    const updateInput: Prisma.AssetUpdateInput = {
      ...(data.name ? { name: data.name } : {}),
      description: data.description !== undefined ? data.description : undefined,
      serialNumber: data.serialNumber !== undefined ? data.serialNumber : undefined,
      ...(data.status ? { status: data.status } : {}),
      ...(data.condition ? { condition: data.condition } : {}),
      purchaseDate: data.purchaseDate !== undefined ? data.purchaseDate : undefined,
      purchaseCost: data.purchaseCost !== undefined ? (data.purchaseCost ? new Prisma.Decimal(data.purchaseCost) : null) : undefined,
      warrantyExpiry: data.warrantyExpiry !== undefined ? data.warrantyExpiry : undefined,
      imageUrl: data.imageUrl !== undefined ? data.imageUrl : undefined,
      notes: data.notes !== undefined ? data.notes : undefined,
      ...(data.categoryId ? { category: { connect: { id: data.categoryId } } } : {}),
      ...(data.locationId !== undefined
        ? data.locationId
          ? { location: { connect: { id: data.locationId } } }
          : { location: { disconnect: true } }
        : {}),
      ...(data.vendorId !== undefined
        ? data.vendorId
          ? { vendor: { connect: { id: data.vendorId } } }
          : { vendor: { disconnect: true } }
        : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    };

    const updatedAsset = await this.assetRepository.update(id, updateInput);

    await this.auditLogService.log({
      userId: operatorId,
      assetId: id,
      action: AuditAction.UPDATE,
      entity: 'Asset',
      entityId: id,
      oldValues: existingAsset,
      newValues: updatedAsset,
    });

    return updatedAsset;
  }

  async deleteAsset(id: string, operatorId: string) {
    const existingAsset = await this.assetRepository.findById(id);
    if (!existingAsset || existingAsset.deletedAt) {
      throw ApiError.notFound('Asset not found');
    }

    // Check if asset is currently issued or booked
    if (existingAsset.status === AssetStatus.ISSUED) {
      throw ApiError.badRequest('Cannot delete an asset that is currently issued');
    }

    await this.assetRepository.softDelete(id);

    await this.auditLogService.log({
      userId: operatorId,
      assetId: id,
      action: AuditAction.DELETE,
      entity: 'Asset',
      entityId: id,
    });
  }
}
