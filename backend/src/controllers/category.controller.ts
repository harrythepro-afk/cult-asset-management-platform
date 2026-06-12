import { Response, Request } from 'express';
import { CategoryService } from '../services/category.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';

export class CategoryController {
  private categoryService = new CategoryService();

  getCategories = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);

    const { data, total } = await this.categoryService.getCategories({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Categories retrieved successfully');
  });

  getCategoryById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await this.categoryService.getCategoryById(req.params.id);
    return ApiResponse.success(res, category, 'Category retrieved successfully');
  });

  createCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const category = await this.categoryService.createCategory(req.body, operatorId);
    return ApiResponse.created(res, category, 'Category created successfully');
  });

  updateCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const category = await this.categoryService.updateCategory(req.params.id, req.body, operatorId);
    return ApiResponse.success(res, category, 'Category updated successfully');
  });

  deleteCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    await this.categoryService.deleteCategory(req.params.id, operatorId);
    return ApiResponse.noContent(res);
  });
}
