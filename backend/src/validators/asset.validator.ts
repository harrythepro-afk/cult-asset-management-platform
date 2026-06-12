import { z } from 'zod';
import { AssetStatus, AssetCondition } from '@prisma/client';

export const createAssetSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Asset name is required'),
    description: z.string().optional().nullable(),
    serialNumber: z.string().optional().nullable(),
    status: z.nativeEnum(AssetStatus).optional(),
    condition: z.nativeEnum(AssetCondition).optional(),
    purchaseDate: z.preprocess((val) => (val ? new Date(val as string) : undefined), z.date().optional().nullable()),
    purchaseCost: z.preprocess((val) => (val !== undefined && val !== null ? Number(val) : undefined), z.number().nonnegative().optional().nullable()),
    warrantyExpiry: z.preprocess((val) => (val ? new Date(val as string) : undefined), z.date().optional().nullable()),
    imageUrl: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
    categoryId: z.string().uuid('Invalid category ID'),
    locationId: z.string().uuid('Invalid location ID').optional().nullable(),
    vendorId: z.string().uuid('Invalid vendor ID').optional().nullable(),
  }),
});

export const updateAssetSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Asset name is required').optional(),
    description: z.string().optional().nullable(),
    serialNumber: z.string().optional().nullable(),
    status: z.nativeEnum(AssetStatus).optional(),
    condition: z.nativeEnum(AssetCondition).optional(),
    purchaseDate: z.preprocess((val) => (val ? new Date(val as string) : undefined), z.date().optional().nullable()),
    purchaseCost: z.preprocess((val) => (val !== undefined && val !== null ? Number(val) : undefined), z.number().nonnegative().optional().nullable()),
    warrantyExpiry: z.preprocess((val) => (val ? new Date(val as string) : undefined), z.date().optional().nullable()),
    imageUrl: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
    categoryId: z.string().uuid('Invalid category ID').optional(),
    locationId: z.string().uuid('Invalid location ID').optional().nullable(),
    vendorId: z.string().uuid('Invalid vendor ID').optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});
