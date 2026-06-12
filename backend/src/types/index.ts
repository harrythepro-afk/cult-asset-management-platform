import { Request } from 'express';
import { ParamsFlatDictionary } from 'express-serve-static-core';
import { RoleName } from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  role: RoleName;
  permissions: string[];
}

export interface AuthRequest extends Request<ParamsFlatDictionary> {
  user?: AuthUser;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: RoleName;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: RoleName;
  };
}

// Global Express overrides
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      params: ParamsFlatDictionary;
    }
  }
}
