import { VendorRepository } from '../repositories/vendor.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { AuditAction } from '@prisma/client';

export class VendorService {
  private vendorRepository = new VendorRepository();
  private auditLogService = new AuditLogService();

  async getVendorById(id: string) {
    const vendor = await this.vendorRepository.findById(id);
    if (!vendor) {
      throw ApiError.notFound('Vendor not found');
    }
    return vendor;
  }

  async getVendors(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }) {
    const data = await this.vendorRepository.findMany(params);
    const total = await this.vendorRepository.count(params);
    return { data, total };
  }

  async createVendor(data: any, operatorId: string) {
    const existing = await this.vendorRepository.findByName(data.name);
    if (existing) {
      throw ApiError.conflict('Vendor with this name already exists');
    }

    const vendor = await this.vendorRepository.create({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      website: data.website || null,
      contactName: data.contactName || null,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.CREATE,
      entity: 'Vendor',
      entityId: vendor.id,
      newValues: vendor,
    });

    return vendor;
  }

  async updateVendor(id: string, data: any, operatorId: string) {
    const existingVendor = await this.vendorRepository.findById(id);
    if (!existingVendor) {
      throw ApiError.notFound('Vendor not found');
    }

    if (data.name && data.name !== existingVendor.name) {
      const nameTaken = await this.vendorRepository.findByName(data.name);
      if (nameTaken) {
        throw ApiError.conflict('Vendor with this name already exists');
      }
    }

    const vendor = await this.vendorRepository.update(id, {
      name: data.name,
      email: data.email !== undefined ? data.email : undefined,
      phone: data.phone !== undefined ? data.phone : undefined,
      address: data.address !== undefined ? data.address : undefined,
      website: data.website !== undefined ? data.website : undefined,
      contactName: data.contactName !== undefined ? data.contactName : undefined,
      isActive: data.isActive !== undefined ? data.isActive : undefined,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.UPDATE,
      entity: 'Vendor',
      entityId: id,
      oldValues: existingVendor,
      newValues: vendor,
    });

    return vendor;
  }

  async deleteVendor(id: string, operatorId: string) {
    const vendor = await this.vendorRepository.findById(id);
    if (!vendor) {
      throw ApiError.notFound('Vendor not found');
    }

    await this.vendorRepository.delete(id);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.DELETE,
      entity: 'Vendor',
      entityId: id,
    });
  }
}
