import { Prisma, MaintenanceStatus } from '@prisma/client';
import { prisma } from '../config/database';

export class MaintenanceRepository {
  async findById(id: string) {
    return prisma.assetMaintenance.findUnique({
      where: { id },
      include: {
        asset: true,
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    assetId?: string;
    status?: MaintenanceStatus;
  }) {
    const { skip, take, search, sortBy, sortOrder, assetId, status } = params;

    const where: Prisma.AssetMaintenanceWhereInput = {
      ...(assetId ? { assetId } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { vendor: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.assetMaintenance.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
      include: {
        asset: true,
      },
    });
  }

  async count(params: {
    search?: string;
    assetId?: string;
    status?: MaintenanceStatus;
  }) {
    const { search, assetId, status } = params;

    const where: Prisma.AssetMaintenanceWhereInput = {
      ...(assetId ? { assetId } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { vendor: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.assetMaintenance.count({ where });
  }

  async create(data: Prisma.AssetMaintenanceUncheckedCreateInput) {
    return prisma.assetMaintenance.create({
      data,
      include: {
        asset: true,
      },
    });
  }

  async update(id: string, data: Prisma.AssetMaintenanceUpdateInput) {
    return prisma.assetMaintenance.update({
      where: { id },
      data,
      include: {
        asset: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.assetMaintenance.delete({
      where: { id },
    });
  }
}
