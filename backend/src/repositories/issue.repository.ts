import { Prisma, IssueStatus } from '@prisma/client';
import { prisma } from '../config/database';

export class IssueRepository {
  async findById(id: string) {
    return prisma.assetIssue.findUnique({
      where: { id },
      include: {
        asset: true,
        issuedTo: true,
        issuedBy: true,
        booking: true,
        returnRecord: true,
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    issuedToId?: string;
    status?: IssueStatus;
    assetId?: string;
  }) {
    const { skip, take, search, sortBy, sortOrder, issuedToId, status, assetId } = params;

    const where: Prisma.AssetIssueWhereInput = {
      ...(issuedToId ? { issuedToId } : {}),
      ...(status ? { status } : {}),
      ...(assetId ? { assetId } : {}),
      ...(search
        ? {
            OR: [
              { notes: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
              { issuedTo: { firstName: { contains: search, mode: 'insensitive' } } },
              { issuedTo: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.assetIssue.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
      include: {
        asset: true,
        issuedTo: true,
        issuedBy: true,
        booking: true,
        returnRecord: true,
      },
    });
  }

  async count(params: {
    search?: string;
    issuedToId?: string;
    status?: IssueStatus;
    assetId?: string;
  }) {
    const { search, issuedToId, status, assetId } = params;

    const where: Prisma.AssetIssueWhereInput = {
      ...(issuedToId ? { issuedToId } : {}),
      ...(status ? { status } : {}),
      ...(assetId ? { assetId } : {}),
      ...(search
        ? {
            OR: [
              { notes: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
              { issuedTo: { firstName: { contains: search, mode: 'insensitive' } } },
              { issuedTo: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.assetIssue.count({ where });
  }

  async create(data: Prisma.AssetIssueUncheckedCreateInput) {
    return prisma.assetIssue.create({
      data,
      include: {
        asset: true,
        issuedTo: true,
      },
    });
  }

  async update(id: string, data: Prisma.AssetIssueUpdateInput) {
    return prisma.assetIssue.update({
      where: { id },
      data,
      include: {
        asset: true,
        issuedTo: true,
        issuedBy: true,
      },
    });
  }

  async findActiveByAssetId(assetId: string) {
    return prisma.assetIssue.findFirst({
      where: {
        assetId,
        status: { in: [IssueStatus.ISSUED, IssueStatus.OVERDUE] },
      },
      include: {
        asset: true,
        issuedTo: true,
      },
    });
  }
}
