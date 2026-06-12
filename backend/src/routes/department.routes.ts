import { Router } from 'express';
import { DepartmentController } from '../controllers/department.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { z } from 'zod';

const router = Router();
const controller = new DepartmentController();

const createDepartmentSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional().nullable(),
    managerId: z.string().uuid('Invalid manager user ID format').optional().nullable(),
  }),
});

const updateDepartmentSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    description: z.string().optional().nullable(),
    managerId: z.string().uuid('Invalid manager user ID format').optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});

router.use(authMiddleware);

router.get('/', requirePermission('department', 'read'), controller.getDepartments);
router.get('/:id', requirePermission('department', 'read'), validate(uuidParamSchema), controller.getDepartmentById);
router.post('/', requirePermission('department', 'create'), validate(createDepartmentSchema), controller.createDepartment);
router.put('/:id', requirePermission('department', 'update'), validate(uuidParamSchema), validate(updateDepartmentSchema), controller.updateDepartment);
router.delete('/:id', requirePermission('department', 'delete'), validate(uuidParamSchema), controller.deleteDepartment);

export default router;
