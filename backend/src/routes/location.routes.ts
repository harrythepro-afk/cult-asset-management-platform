import { Router } from 'express';
import { LocationController } from '../controllers/location.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { z } from 'zod';

const router = Router();
const controller = new LocationController();

const createLocationSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    address: z.string().optional().nullable(),
    building: z.string().optional().nullable(),
    floor: z.string().optional().nullable(),
    room: z.string().optional().nullable(),
  }),
});

const updateLocationSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    address: z.string().optional().nullable(),
    building: z.string().optional().nullable(),
    floor: z.string().optional().nullable(),
    room: z.string().optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});

router.use(authMiddleware);

router.get('/', requirePermission('location', 'read'), controller.getLocations);
router.get('/:id', requirePermission('location', 'read'), validate(uuidParamSchema), controller.getLocationById);
router.post('/', requirePermission('location', 'create'), validate(createLocationSchema), controller.createLocation);
router.put('/:id', requirePermission('location', 'update'), validate(uuidParamSchema), validate(updateLocationSchema), controller.updateLocation);
router.delete('/:id', requirePermission('location', 'delete'), validate(uuidParamSchema), controller.deleteLocation);

export default router;
