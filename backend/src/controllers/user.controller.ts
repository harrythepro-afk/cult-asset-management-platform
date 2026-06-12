import { Response } from 'express';
import { UserService } from '../services/user.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';

export class UserController {
  private userService = new UserService();

  getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);
    const departmentId = req.query.departmentId as string | undefined;

    const { data, total } = await this.userService.getUsers({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
      departmentId,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Users retrieved successfully');
  });

  getUserById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await this.userService.getUserById(req.params.id);
    return ApiResponse.success(res, user, 'User retrieved successfully');
  });

  createUser = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const user = await this.userService.createUser(req.body, operatorId);
    return ApiResponse.created(res, user, 'User created successfully');
  });

  updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const user = await this.userService.updateUser(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, user, 'User updated successfully');
  });

  deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.userService.deleteUser(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
