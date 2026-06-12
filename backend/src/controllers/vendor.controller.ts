import { Response, Request } from 'express';
import { VendorService } from '../services/vendor.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';

export class VendorController {
  private vendorService = new VendorService();

  getVendors = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);

    const { data, total } = await this.vendorService.getVendors({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Vendors retrieved successfully');
  });

  getVendorById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const vendor = await this.vendorService.getVendorById(req.params.id);
    return ApiResponse.success(res, vendor, 'Vendor retrieved successfully');
  });

  createVendor = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const vendor = await this.vendorService.createVendor(req.body, operatorId);
    return ApiResponse.created(res, vendor, 'Vendor created successfully');
  });

  updateVendor = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const vendor = await this.vendorService.updateVendor(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, vendor, 'Vendor updated successfully');
  });

  deleteVendor = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.vendorService.deleteVendor(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
