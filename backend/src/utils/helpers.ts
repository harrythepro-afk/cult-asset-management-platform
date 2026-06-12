import { v4 as uuidv4 } from 'uuid';

export function generateAssetTag(): string {
  const prefix = 'AST';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function generateQRCode(): string {
  return `QR-${uuidv4()}`;
}

export function parsePaginationParams(query: {
  page?: string;
  limit?: string;
}): { page: number; limit: number; skip: number } {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function parseSearchParams(query: {
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}): { search?: string; sortBy: string; sortOrder: 'asc' | 'desc' } {
  return {
    search: query.search?.trim() || undefined,
    sortBy: query.sortBy || 'createdAt',
    sortOrder: (query.sortOrder === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc',
  };
}

export function excludeFields<T extends Record<string, any>, Key extends keyof T>(
  obj: T,
  keys: Key[]
): Omit<T, Key> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

export function parseRefreshExpiresIn(expiresIn: string): number {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 days
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 's': return value * 1000;
    case 'm': return value * 60 * 1000;
    case 'h': return value * 60 * 60 * 1000;
    case 'd': return value * 24 * 60 * 60 * 1000;
    default: return 7 * 24 * 60 * 60 * 1000;
  }
}
