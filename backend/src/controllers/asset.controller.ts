import { Response, Request } from 'express';
import { AssetService } from '../services/asset.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';
import { AssetStatus, AssetCondition } from '@prisma/client';

export class AssetController {
  private assetService = new AssetService();

  getAssets = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);
    const categoryId = req.query.categoryId as string | undefined;
    const status = req.query.status as AssetStatus | undefined;
    const condition = req.query.condition as AssetCondition | undefined;

    const { data, total } = await this.assetService.getAssets({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
      categoryId,
      status,
      condition,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Assets retrieved successfully');
  });

  getAssetById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const asset = await this.assetService.getAssetById(req.params.id);
    return ApiResponse.success(res, asset, 'Asset retrieved successfully');
  });

  getAssetByTag = asyncHandler(async (req: AuthRequest, res: Response) => {
    const asset = await this.assetService.getAssetByTag(req.params.tag);
    return ApiResponse.success(res, asset, 'Asset retrieved successfully');
  });

  createAsset = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const asset = await this.assetService.createAsset(req.body, operatorId);
    return ApiResponse.created(res, asset, 'Asset created successfully');
  });

  updateAsset = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const asset = await this.assetService.updateAsset(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, asset, 'Asset updated successfully');
  });

  deleteAsset = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.assetService.deleteAsset(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
