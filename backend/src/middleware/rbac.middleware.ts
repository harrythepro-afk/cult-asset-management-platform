import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/apiError';
import { RoleName } from '@prisma/client';

export function requirePermission(resource: string, action: string) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    // Admins bypass all permission checks
    if (req.user.role === RoleName.ADMIN) {
      return next();
    }

    const requiredPermission = `${resource}:${action}`;
    const hasPermission = req.user.permissions.includes(requiredPermission);

    if (!hasPermission) {
      return next(ApiError.forbidden(`You do not have permission to ${action} ${resource}`));
    }

    next();
  };
}

export function requireAnyRole(roles: RoleName[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (roles.includes(req.user.role)) {
      return next();
    }

    return next(ApiError.forbidden('You do not have the required role to access this resource'));
  };
}
