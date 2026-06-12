import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { ApiResponse } from '../utils/apiResponse';

export function errorMiddleware(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors: Record<string, string[]> | undefined;

  // Log error
  if (err.statusCode >= 500 || !err.statusCode) {
    logger.error('Unhandled Error:', err);
  } else {
    logger.warn(`Client Error [${err.statusCode}]: ${err.message}`);
  }

  // Handle ApiError
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  }
  // Handle Zod Error
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation error';
    errors = {};
    err.errors.forEach((e) => {
      const path = e.path.join('.');
      if (!errors![path]) {
        errors![path] = [];
      }
      errors![path].push(e.message);
    });
  }
  // Handle Prisma Known Request Errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        statusCode = 409;
        const target = (err.meta?.target as string[]) || [];
        message = `Conflict: Field(s) ${target.join(', ')} already exist`;
        break;
      }
      case 'P2025': {
        statusCode = 404;
        message = (err.meta?.cause as string) || 'Record not found';
        break;
      }
      case 'P2003': {
        statusCode = 400;
        message = 'Foreign key constraint failed';
        break;
      }
      default: {
        statusCode = 400;
        message = `Database error: ${err.message}`;
      }
    }
  }
  // Handle standard errors
  else if (err instanceof Error) {
    message = err.message;
  }

  const response: any = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (env.isDevelopment && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
