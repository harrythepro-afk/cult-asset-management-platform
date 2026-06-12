import { z } from 'zod';

export const createBookingSchema = z.object({
  body: z.object({
    assetId: z.string().uuid('Invalid asset ID'),
    purpose: z.string().min(1, 'Purpose is required'),
    startDate: z.preprocess((val) => new Date(val as string), z.date()),
    endDate: z.preprocess((val) => new Date(val as string), z.date()),
  }).refine((data) => data.endDate > data.startDate, {
    message: 'End date must be after start date',
    path: ['endDate'],
  }),
});

export const rejectBookingSchema = z.object({
  body: z.object({
    rejectionNote: z.string().min(1, 'Rejection note is required'),
  }),
});
