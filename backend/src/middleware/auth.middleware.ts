import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/database';
import { ApiError } from '../utils/apiError';
import { AuthRequest, TokenPayload, AuthUser } from '../types';
import { RoleName } from '@prisma/client';

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  console.log('DEBUG [authMiddleware]: started. Auth header:', req.headers.authorization);
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(ApiError.unauthorized('Access token is missing or invalid'));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(ApiError.unauthorized('Access token is missing'));
    }

    let decoded: TokenPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    } catch (err) {
      return next(ApiError.unauthorized('Token is invalid or expired'));
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return next(ApiError.unauthorized('User associated with this token does not exist'));
    }

    if (!user.isActive || user.deletedAt) {
      return next(ApiError.forbidden('Your account is deactivated'));
    }

    const permissions = user.role.permissions.map(
      (rp) => `${rp.permission.resource}:${rp.permission.action}`
    );

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.name as RoleName,
      permissions,
    };

    console.log('DEBUG [authMiddleware]: finished successfully. req.user:', req.user);
    next();
  } catch (error) {
    next(error);
  }
}
