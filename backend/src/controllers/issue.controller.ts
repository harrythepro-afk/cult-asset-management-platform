import { Response } from 'express';
import { IssueService } from '../services/issue.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';
import { IssueStatus } from '@prisma/client';

export class IssueController {
  private issueService = new IssueService();

  getIssues = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);
    const issuedToId = req.query.issuedToId as string | undefined;
    const status = req.query.status as IssueStatus | undefined;
    const assetId = req.query.assetId as string | undefined;

    const { data, total } = await this.issueService.getIssues({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
      issuedToId,
      status,
      assetId,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Issues retrieved successfully');
  });

  getIssueById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const issue = await this.issueService.getIssueById(req.params.id);
    return ApiResponse.success(res, issue, 'Issue record retrieved successfully');
  });

  issueAsset = asyncHandler(async (req: AuthRequest, res: Response) => {
    const operatorId = req.user!.id;
    const issue = await this.issueService.issueAsset(req.body, operatorId);
    return ApiResponse.created(res, issue, 'Asset checked out successfully');
  });
}
