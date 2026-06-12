import { Response, Request } from 'express';
import { LocationService } from '../services/location.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';

export class LocationController {
  private locationService = new LocationService();

  getLocations = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);

    const { data, total } = await this.locationService.getLocations({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Locations retrieved successfully');
  });

  getLocationById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const location = await this.locationService.getLocationById(req.params.id);
    return ApiResponse.success(res, location, 'Location retrieved successfully');
  });

  createLocation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const location = await this.locationService.createLocation(req.body, operatorId);
    return ApiResponse.created(res, location, 'Location created successfully');
  });

  updateLocation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const location = await this.locationService.updateLocation(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, location, 'Location updated successfully');
  });

  deleteLocation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.locationService.deleteLocation(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
