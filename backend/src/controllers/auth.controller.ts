import { Response, Request } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

export class AuthController {
  private authService = new AuthService();

  getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    console.log('DEBUG [AuthController.getMe]: started. userId:', userId);
    const user = await this.authService.getMe(userId);
    console.log('DEBUG [AuthController.getMe]: retrieved user successfully');
    return ApiResponse.success(res, user, 'User profile retrieved successfully');
  });

  register = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.authService.register(req.body);
    return ApiResponse.created(res, user, 'User registered successfully');
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const ipAddress = req.ip || req.socket.remoteAddress || undefined;
    const userAgent = req.headers['user-agent'];

    const result = await this.authService.login({
      email: req.body.email,
      password: req.body.password,
      ipAddress,
      userAgent,
    });

    return ApiResponse.success(res, result, 'Login successful');
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.refresh(req.body.refreshToken);
    return ApiResponse.success(res, result, 'Tokens refreshed successfully');
  });

  logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    await this.authService.logout(req.body.refreshToken, userId);
    return ApiResponse.success(res, null, 'Logged out successfully');
  });

  changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    await this.authService.changePassword(
      userId,
      req.body.currentPassword,
      req.body.newPassword
    );
    return ApiResponse.success(res, null, 'Password changed successfully');
  });
}
