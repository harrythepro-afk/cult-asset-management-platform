import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

export class DepartmentRepository {
  async findById(id: string) {
    return prisma.department.findUnique({
      where: { id },
    });
  }

  async findByName(name: string) {
    return prisma.department.findUnique({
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

    const where: Prisma.DepartmentWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.department.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
    });
  }

  async count(params: { search?: string }) {
    const { search } = params;

    const where: Prisma.DepartmentWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return prisma.department.count({ where });
  }

  async create(data: Prisma.DepartmentCreateInput) {
    return prisma.department.create({ data });
  }

  async update(id: string, data: Prisma.DepartmentUpdateInput) {
    return prisma.department.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.department.delete({
      where: { id },
    });
  }
}
