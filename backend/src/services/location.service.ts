import { LocationRepository } from '../repositories/location.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { AuditAction } from '@prisma/client';

export class LocationService {
  private locationRepository = new LocationRepository();
  private auditLogService = new AuditLogService();

  async getLocationById(id: string) {
    const location = await this.locationRepository.findById(id);
    if (!location) {
      throw ApiError.notFound('Location not found');
    }
    return location;
  }

  async getLocations(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }) {
    const data = await this.locationRepository.findMany(params);
    const total = await this.locationRepository.count(params);
    return { data, total };
  }

  async createLocation(data: any, operatorId: string) {
    const existing = await this.locationRepository.findByName(data.name);
    if (existing) {
      throw ApiError.conflict('Location with this name already exists');
    }

    const location = await this.locationRepository.create({
      name: data.name,
      address: data.address || null,
      building: data.building || null,
      floor: data.floor || null,
      room: data.room || null,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.CREATE,
      entity: 'Location',
      entityId: location.id,
      newValues: location,
    });

    return location;
  }

  async updateLocation(id: string, data: any, operatorId: string) {
    const existingLocation = await this.locationRepository.findById(id);
    if (!existingLocation) {
      throw ApiError.notFound('Location not found');
    }

    if (data.name && data.name !== existingLocation.name) {
      const nameTaken = await this.locationRepository.findByName(data.name);
      if (nameTaken) {
        throw ApiError.conflict('Location with this name already exists');
      }
    }

    const location = await this.locationRepository.update(id, {
      name: data.name,
      address: data.address !== undefined ? data.address : undefined,
      building: data.building !== undefined ? data.building : undefined,
      floor: data.floor !== undefined ? data.floor : undefined,
      room: data.room !== undefined ? data.room : undefined,
      isActive: data.isActive !== undefined ? data.isActive : undefined,
    });

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.UPDATE,
      entity: 'Location',
      entityId: id,
      oldValues: existingLocation,
      newValues: location,
    });

    return location;
  }

  async deleteLocation(id: string, operatorId: string) {
    const location = await this.locationRepository.findById(id);
    if (!location) {
      throw ApiError.notFound('Location not found');
    }

    await this.locationRepository.delete(id);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.DELETE,
      entity: 'Location',
      entityId: id,
    });
  }
}
