import { Request, Response, NextFunction } from 'express';

type AsyncHandlerFn = (req: any, res: any, next: any) => Promise<any>;

export const asyncHandler = (fn: AsyncHandlerFn) => {
  return (req: any, res: any, next: any): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
