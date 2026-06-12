import { Prisma, Asset, AssetStatus, AssetCondition } from '@prisma/client';
import { prisma } from '../config/database';

export class AssetRepository {
  async findById(id: string) {
    return prisma.asset.findUnique({
      where: { id },
      include: {
        category: true,
        location: true,
        vendor: true,
      },
    });
  }

  async findByAssetTag(assetTag: string) {
    return prisma.asset.findUnique({
      where: { assetTag },
      include: {
        category: true,
        location: true,
        vendor: true,
      },
    });
  }

  async findBySerialNumber(serialNumber: string) {
    return prisma.asset.findUnique({
      where: { serialNumber },
      include: {
        category: true,
        location: true,
        vendor: true,
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    categoryId?: string;
    status?: AssetStatus;
    condition?: AssetCondition;
  }) {
    const { skip, take, search, sortBy, sortOrder, categoryId, status, condition } = params;

    const where: Prisma.AssetWhereInput = {
      deletedAt: null,
      ...(categoryId ? { categoryId } : {}),
      ...(status ? { status } : {}),
      ...(condition ? { condition } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { assetTag: { contains: search, mode: 'insensitive' } },
              { serialNumber: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.asset.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
      include: {
        category: true,
        location: true,
        vendor: true,
      },
    });
  }

  async count(params: {
    search?: string;
    categoryId?: string;
    status?: AssetStatus;
    condition?: AssetCondition;
  }) {
    const { search, categoryId, status, condition } = params;

    const where: Prisma.AssetWhereInput = {
      deletedAt: null,
      ...(categoryId ? { categoryId } : {}),
      ...(status ? { status } : {}),
      ...(condition ? { condition } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { assetTag: { contains: search, mode: 'insensitive' } },
              { serialNumber: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.asset.count({ where });
  }

  async create(data: Prisma.AssetCreateInput) {
    return prisma.asset.create({
      data,
      include: {
        category: true,
        location: true,
        vendor: true,
      },
    });
  }

  async update(id: string, data: Prisma.AssetUpdateInput) {
    return prisma.asset.update({
      where: { id },
      data,
      include: {
        category: true,
        location: true,
        vendor: true,
      },
    });
  }

  async softDelete(id: string) {
    return prisma.asset.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      },
    });
  }
}
