import { prisma } from '../config/database';
import { AssetStatus, IssueStatus, BookingStatus } from '@prisma/client';

export class AnalyticsService {
  async getDashboardStats() {
    console.log('DEBUG [AnalyticsService.getDashboardStats]: started parallel db fetch');
    const [
      totalAssets,
      availableAssets,
      issuedAssets,
      maintenanceAssets,
      totalUsers,
      overdueIssues,
      totalAssetValueRaw,
      statusDistributionRaw,
      categoryDistributionRaw,
      categories,
      maintenanceCosts,
      recentBookings,
    ] = await Promise.all([
      prisma.asset.count({ where: { deletedAt: null } }),
      prisma.asset.count({ where: { status: AssetStatus.AVAILABLE, deletedAt: null } }),
      prisma.asset.count({ where: { status: AssetStatus.ISSUED, deletedAt: null } }),
      prisma.asset.count({ where: { status: AssetStatus.UNDER_MAINTENANCE, deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.assetIssue.count({
        where: {
          status: IssueStatus.ISSUED,
          expectedReturn: { lt: new Date() },
        },
      }),
      prisma.asset.aggregate({
        _sum: {
          purchaseCost: true,
        },
        where: {
          deletedAt: null,
        },
      }),
      prisma.asset.groupBy({
        by: ['status'],
        where: { deletedAt: null },
        _count: {
          id: true,
        },
      }),
      prisma.asset.groupBy({
        by: ['categoryId'],
        where: { deletedAt: null },
        _count: {
          id: true,
        },
      }),
      prisma.category.findMany({
        select: {
          id: true,
          name: true,
        },
      }),
      prisma.assetMaintenance.aggregate({
        _sum: {
          cost: true,
        },
        where: {
          status: 'COMPLETED',
        },
      }),
      prisma.assetBooking.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          asset: {
            select: {
              id: true,
              name: true,
              assetTag: true,
            },
          },
          requester: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
    ]);

    console.log('DEBUG [AnalyticsService.getDashboardStats]: parallel db fetch completed');

    const totalAssetValue = totalAssetValueRaw._sum.purchaseCost ? Number(totalAssetValueRaw._sum.purchaseCost) : 0;

    const statusDistribution = statusDistributionRaw.map((item) => ({
      status: item.status,
      count: item._count.id,
    }));

    const categoryDistribution = categoryDistributionRaw.map((item) => {
      const cat = categories.find((c) => c.id === item.categoryId);
      return {
        categoryId: item.categoryId,
        categoryName: cat ? cat.name : 'Unknown',
        count: item._count.id,
      };
    });

    return {
      summary: {
        totalAssets,
        availableAssets,
        issuedAssets,
        maintenanceAssets,
        totalUsers,
        overdueIssues,
        totalMaintenanceCost: maintenanceCosts._sum.cost ? Number(maintenanceCosts._sum.cost) : 0,
        totalAssetValue,
      },
      statusDistribution,
      categoryDistribution,
      recentBookings,
    };
  }
}
