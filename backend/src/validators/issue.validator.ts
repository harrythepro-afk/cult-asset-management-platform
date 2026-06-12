import { z } from 'zod';
import { AssetCondition } from '@prisma/client';

export const issueAssetSchema = z.object({
  body: z.object({
    bookingId: z.string().uuid('Invalid booking ID format').optional().nullable(),
    assetId: z.string().uuid('Invalid asset ID format').optional().nullable(),
    issuedToId: z.string().uuid('Invalid user ID format').optional().nullable(),
    expectedReturn: z.preprocess((val) => new Date(val as string), z.date()),
    conditionOnIssue: z.nativeEnum(AssetCondition),
    notes: z.string().optional().nullable(),
  }).refine(
    (data) => data.bookingId || (data.assetId && data.issuedToId),
    {
      message: 'Either bookingId or both assetId and issuedToId must be provided',
      path: ['assetId'],
    }
  ),
});
