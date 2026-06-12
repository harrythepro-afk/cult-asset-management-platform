import { Prisma, AuditAction } from '@prisma/client';
import { prisma } from '../config/database';

export class AuditLogRepository {
  async findById(id: string) {
    return prisma.auditLog.findUnique({
      where: { id },
      include: {
        user: true,
        asset: true,
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    search?: string;
    entity?: string;
    action?: AuditAction;
    userId?: string;
    assetId?: string;
  }) {
    const { skip, take, search, entity, action, userId, assetId } = params;

    const where: Prisma.AuditLogWhereInput = {
      ...(entity ? { entity } : {}),
      ...(action ? { action } : {}),
      ...(userId ? { userId } : {}),
      ...(assetId ? { assetId } : {}),
      ...(search
        ? {
            OR: [
              { entity: { contains: search, mode: 'insensitive' } },
              { entityId: { contains: search, mode: 'insensitive' } },
              { user: { firstName: { contains: search, mode: 'insensitive' } } },
              { user: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.auditLog.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        asset: true,
      },
    });
  }

  async count(params: {
    search?: string;
    entity?: string;
    action?: AuditAction;
    userId?: string;
    assetId?: string;
  }) {
    const { search, entity, action, userId, assetId } = params;

    const where: Prisma.AuditLogWhereInput = {
      ...(entity ? { entity } : {}),
      ...(action ? { action } : {}),
      ...(userId ? { userId } : {}),
      ...(assetId ? { assetId } : {}),
      ...(search
        ? {
            OR: [
              { entity: { contains: search, mode: 'insensitive' } },
              { entityId: { contains: search, mode: 'insensitive' } },
              { user: { firstName: { contains: search, mode: 'insensitive' } } },
              { user: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.auditLog.count({ where });
  }

  async create(data: Prisma.AuditLogUncheckedCreateInput) {
    return prisma.auditLog.create({
      data,
    });
  }
}
