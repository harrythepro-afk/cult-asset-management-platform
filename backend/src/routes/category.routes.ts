import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { z } from 'zod';

const router = Router();
const controller = new CategoryController();

const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional().nullable(),
    icon: z.string().optional().nullable(),
  }),
});

const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    description: z.string().optional().nullable(),
    icon: z.string().optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});

router.use(authMiddleware);

router.get('/', requirePermission('category', 'read'), controller.getCategories);
router.get('/:id', requirePermission('category', 'read'), validate(uuidParamSchema), controller.getCategoryById);
router.post('/', requirePermission('category', 'create'), validate(createCategorySchema), controller.createCategory);
router.put('/:id', requirePermission('category', 'update'), validate(uuidParamSchema), validate(updateCategorySchema), controller.updateCategory);
router.delete('/:id', requirePermission('category', 'delete'), validate(uuidParamSchema), controller.deleteCategory);

export default router;
