import { Response, Request } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export class AnalyticsController {
  private analyticsService = new AnalyticsService();

  getDashboardStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await this.analyticsService.getDashboardStats();
    return ApiResponse.success(res, stats, 'Dashboard statistics retrieved successfully');
  });
}
