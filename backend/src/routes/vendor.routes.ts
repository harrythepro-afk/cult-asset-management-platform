import { Router } from 'express';
import { VendorController } from '../controllers/vendor.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { z } from 'zod';

const router = Router();
const controller = new VendorController();

const createVendorSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email format').optional().nullable().or(z.string().length(0).optional().nullable()),
    phone: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    website: z.string().optional().nullable(),
    contactName: z.string().optional().nullable(),
  }),
});

const updateVendorSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    email: z.string().email('Invalid email format').optional().nullable().or(z.string().length(0).optional().nullable()),
    phone: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    website: z.string().optional().nullable(),
    contactName: z.string().optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});

router.use(authMiddleware);

router.get('/', requirePermission('vendor', 'read'), controller.getVendors);
router.get('/:id', requirePermission('vendor', 'read'), validate(uuidParamSchema), controller.getVendorById);
router.post('/', requirePermission('vendor', 'create'), validate(createVendorSchema), controller.createVendor);
router.put('/:id', requirePermission('vendor', 'update'), validate(uuidParamSchema), validate(updateVendorSchema), controller.updateVendor);
router.delete('/:id', requirePermission('vendor', 'delete'), validate(uuidParamSchema), controller.deleteVendor);

export default router;
