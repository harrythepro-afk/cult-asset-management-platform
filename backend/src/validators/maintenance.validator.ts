import { z } from 'zod';
import { MaintenanceStatus } from '@prisma/client';

export const createMaintenanceSchema = z.object({
  body: z.object({
    assetId: z.string().uuid('Invalid asset ID format'),
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional().nullable(),
    status: z.nativeEnum(MaintenanceStatus).optional(),
    scheduledDate: z.preprocess((val) => new Date(val as string), z.date()),
    cost: z.preprocess((val) => (val !== undefined && val !== null ? Number(val) : undefined), z.number().nonnegative().optional().nullable()),
    vendor: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const updateMaintenanceSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').optional(),
    description: z.string().optional().nullable(),
    status: z.nativeEnum(MaintenanceStatus).optional(),
    scheduledDate: z.preprocess((val) => (val ? new Date(val as string) : undefined), z.date().optional()),
    completedDate: z.preprocess((val) => (val ? new Date(val as string) : undefined), z.date().optional().nullable()),
    cost: z.preprocess((val) => (val !== undefined && val !== null ? Number(val) : undefined), z.number().nonnegative().optional().nullable()),
    vendor: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});
