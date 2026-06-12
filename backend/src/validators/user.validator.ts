import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters long'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().optional().nullable(),
    avatar: z.string().optional().nullable(),
    roleId: z.string().uuid('Invalid role ID format'),
    departmentId: z.string().uuid('Invalid department ID format').optional().nullable(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters long').optional(),
    firstName: z.string().min(1, 'First name is required').optional(),
    lastName: z.string().min(1, 'Last name is required').optional(),
    phone: z.string().optional().nullable(),
    avatar: z.string().optional().nullable(),
    roleId: z.string().uuid('Invalid role ID format').optional(),
    departmentId: z.string().uuid('Invalid department ID format').optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});
