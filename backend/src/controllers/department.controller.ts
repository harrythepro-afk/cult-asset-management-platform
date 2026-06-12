import { Response, Request } from 'express';
import { DepartmentService } from '../services/department.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';

export class DepartmentController {
  private departmentService = new DepartmentService();

  getDepartments = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);

    const { data, total } = await this.departmentService.getDepartments({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Departments retrieved successfully');
  });

  getDepartmentById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const department = await this.departmentService.getDepartmentById(req.params.id);
    return ApiResponse.success(res, department, 'Department retrieved successfully');
  });

  createDepartment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const department = await this.departmentService.createDepartment(req.body, operatorId);
    return ApiResponse.created(res, department, 'Department created successfully');
  });

  updateDepartment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const department = await this.departmentService.updateDepartment(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, department, 'Department updated successfully');
  });

  deleteDepartment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.departmentService.deleteDepartment(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
