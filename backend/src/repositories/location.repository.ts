import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

export class LocationRepository {
  async findById(id: string) {
    return prisma.location.findUnique({
      where: { id },
    });
  }

  async findByName(name: string) {
    return prisma.location.findUnique({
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

    const where: Prisma.LocationWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { address: { contains: search, mode: 'insensitive' } },
              { building: { contains: search, mode: 'insensitive' } },
              { floor: { contains: search, mode: 'insensitive' } },
              { room: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.location.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    const where: Prisma.LocationWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { address: { contains: search, mode: 'insensitive' } },
              { building: { contains: search, mode: 'insensitive' } },
              { floor: { contains: search, mode: 'insensitive' } },
              { room: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.location.count({ where });
  }

  async create(data: Prisma.LocationCreateInput) {
    return prisma.location.create({ data });
  }

  async update(id: string, data: Prisma.LocationUpdateInput) {
    return prisma.location.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.location.delete({
      where: { id },
    });
  }
}
