import { z } from 'zod';
import { AssetCondition } from '@prisma/client';

export const returnAssetSchema = z.object({
  body: z.object({
    conditionOnReturn: z.nativeEnum(AssetCondition),
    notes: z.string().optional().nullable(),
  }),
});
