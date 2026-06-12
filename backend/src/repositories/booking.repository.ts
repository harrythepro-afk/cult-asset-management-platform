import { Prisma, BookingStatus } from '@prisma/client';
import { prisma } from '../config/database';

export class BookingRepository {
  async findById(id: string) {
    return prisma.assetBooking.findUnique({
      where: { id },
      include: {
        asset: true,
        requester: {
          include: {
            role: true,
            department: true,
          },
        },
        approver: true,
        issue: true,
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    requesterId?: string;
    status?: BookingStatus;
    assetId?: string;
  }) {
    const { skip, take, search, sortBy, sortOrder, requesterId, status, assetId } = params;

    const where: Prisma.AssetBookingWhereInput = {
      ...(requesterId ? { requesterId } : {}),
      ...(status ? { status } : {}),
      ...(assetId ? { assetId } : {}),
      ...(search
        ? {
            OR: [
              { purpose: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
              { requester: { firstName: { contains: search, mode: 'insensitive' } } },
              { requester: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.assetBooking.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder },
      include: {
        asset: true,
        requester: true,
        approver: true,
        issue: true,
      },
    });
  }

  async count(params: {
    search?: string;
    requesterId?: string;
    status?: BookingStatus;
    assetId?: string;
  }) {
    const { search, requesterId, status, assetId } = params;

    const where: Prisma.AssetBookingWhereInput = {
      ...(requesterId ? { requesterId } : {}),
      ...(status ? { status } : {}),
      ...(assetId ? { assetId } : {}),
      ...(search
        ? {
            OR: [
              { purpose: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
              { requester: { firstName: { contains: search, mode: 'insensitive' } } },
              { requester: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return prisma.assetBooking.count({ where });
  }

  async create(data: Prisma.AssetBookingUncheckedCreateInput) {
    return prisma.assetBooking.create({
      data,
      include: {
        asset: true,
        requester: true,
      },
    });
  }

  async update(id: string, data: Prisma.AssetBookingUpdateInput) {
    return prisma.assetBooking.update({
      where: { id },
      data,
      include: {
        asset: true,
        requester: true,
        approver: true,
      },
    });
  }

  async findOverlappingBookings(
    assetId: string,
    startDate: Date,
    endDate: Date,
    excludeBookingId?: string
  ) {
    return prisma.assetBooking.findMany({
      where: {
        assetId,
        id: excludeBookingId ? { not: excludeBookingId } : undefined,
        status: { in: [BookingStatus.PENDING, BookingStatus.APPROVED, BookingStatus.FULFILLED] },
        startDate: { lt: endDate },
        endDate: { gt: startDate },
      },
    });
  }
}
