import { Response } from 'express';
import { MaintenanceService } from '../services/maintenance.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';
import { MaintenanceStatus } from '@prisma/client';

export class MaintenanceController {
  private maintenanceService = new MaintenanceService();

  getMaintenanceRecords = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);
    const assetId = req.query.assetId as string | undefined;
    const status = req.query.status as MaintenanceStatus | undefined;

    const { data, total } = await this.maintenanceService.getMaintenanceRecords({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
      assetId,
      status,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Maintenance records retrieved successfully');
  });

  getMaintenanceById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const record = await this.maintenanceService.getMaintenanceById(req.params.id);
    return ApiResponse.success(res, record, 'Maintenance record retrieved successfully');
  });

  scheduleMaintenance = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const record = await this.maintenanceService.scheduleMaintenance(req.body, operatorId);
    return ApiResponse.created(res, record, 'Maintenance scheduled successfully');
  });

  updateMaintenance = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const record = await this.maintenanceService.updateMaintenance(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, record, 'Maintenance record updated successfully');
  });

  deleteMaintenance = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.maintenanceService.deleteMaintenance(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
