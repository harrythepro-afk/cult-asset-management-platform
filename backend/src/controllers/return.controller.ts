import { Response } from 'express';
import { ReturnService } from '../services/return.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';

export class ReturnController {
  private returnService = new ReturnService();

  getReturns = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);

    const { data, total } = await this.returnService.getReturns({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Returns retrieved successfully');
  });

  getReturnById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const returnRecord = await this.returnService.getReturnById(req.params.id);
    return ApiResponse.success(res, returnRecord, 'Return record retrieved successfully');
  });

  returnAsset = asyncHandler(async (req: AuthRequest, res: Response) => {
    const processedById = req.user!.id;
    const returnRecord = await this.returnService.returnAsset(
      req.params.issueId,
      req.body,
      processedById
    );
    return ApiResponse.created(res, returnRecord, 'Asset return processed successfully');
  });
}
