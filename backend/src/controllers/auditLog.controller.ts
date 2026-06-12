import { Response } from 'express';
import { AuditLogService } from '../services/auditLog.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams } from '../utils/helpers';
import { AuditAction } from '@prisma/client';

export class AuditLogController {
  private auditLogService = new AuditLogService();

  getLogs = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const search = req.query.search as string | undefined;
    const entity = req.query.entity as string | undefined;
    const action = req.query.action as AuditAction | undefined;
    const userId = req.query.userId as string | undefined;
    const assetId = req.query.assetId as string | undefined;

    const { data, total } = await this.auditLogService.getLogs({
      skip,
      take: limit,
      search,
      entity,
      action,
      userId,
      assetId,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Audit logs retrieved successfully');
  });

  getLogById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const log = await this.auditLogService.getLogById(req.params.id);
    if (!log) {
      return ApiResponse.error(res, 404, 'Audit log not found');
    }
    return ApiResponse.success(res, log, 'Audit log retrieved successfully');
  });
}
