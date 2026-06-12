import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

export class VendorRepository {
  async findById(id: string) {
    return prisma.vendor.findUnique({
      where: { id },
    });
  }

  async findByName(name: string) {
    return prisma.vendor.findUnique({
      where: { name },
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

    const where: Prisma.VendorWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { contactName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.vendor.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    const where: Prisma.VendorWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { contactName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.vendor.count({ where });
  }

  async create(data: Prisma.VendorCreateInput) {
    return prisma.vendor.create({ data });
  }

  async update(id: string, data: Prisma.VendorUpdateInput) {
    return prisma.vendor.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.vendor.delete({
      where: { id },
    });
  }
}
