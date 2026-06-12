import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

export class ReturnRepository {
  async findById(id: string) {
    return prisma.assetReturn.findUnique({
      where: { id },
      include: {
        issue: {
          include: {
            asset: true,
            issuedTo: true,
          },
        },
        processedBy: true,
      },
    });
  }

  async findByIssueId(issueId: string) {
    return prisma.assetReturn.findUnique({
      where: { issueId },
      include: {
        issue: true,
        processedBy: true,
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }) {
    const { skip, take, search, sortBy, sortOrder } = params;

    const where: Prisma.AssetReturnWhereInput = {
      ...(search
        ? {
            OR: [
              { notes: { contains: search, mode: 'insensitive' } },
              { issue: { asset: { name: { contains: search, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };

    return prisma.assetReturn.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
      include: {
        issue: {
          include: {
            asset: true,
            issuedTo: true,
          },
        },
        processedBy: true,
      },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    const where: Prisma.AssetReturnWhereInput = {
      ...(search
        ? {
            OR: [
              { notes: { contains: search, mode: 'insensitive' } },
              { issue: { asset: { name: { contains: search, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };

    return prisma.assetReturn.count({ where });
  }

  async create(data: Prisma.AssetReturnUncheckedCreateInput) {
    return prisma.assetReturn.create({
      data,
      include: {
        issue: {
          include: {
            asset: true,
            issuedTo: true,
          },
        },
        processedBy: true,
      },
    });
  }
}
