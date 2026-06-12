import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { createUserSchema, updateUserSchema } from '../validators/user.validator';

const router = Router();
const controller = new UserController();

router.use(authMiddleware);

router.get('/', requirePermission('user', 'read'), controller.getUsers);
router.get('/:id', requirePermission('user', 'read'), validate(uuidParamSchema), controller.getUserById);
router.post('/', requirePermission('user', 'create'), validate(createUserSchema), controller.createUser);
router.put('/:id', requirePermission('user', 'update'), validate(uuidParamSchema), validate(updateUserSchema), controller.updateUser);
router.delete('/:id', requirePermission('user', 'delete'), validate(uuidParamSchema), controller.deleteUser);

export default router;
