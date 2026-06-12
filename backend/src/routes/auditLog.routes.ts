import { Router } from 'express';
import { AuditLogController } from '../controllers/auditLog.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';

const router = Router();
const controller = new AuditLogController();

router.use(authMiddleware);

router.get('/', requirePermission('auditLog', 'read'), controller.getLogs);
router.get('/:id', requirePermission('auditLog', 'read'), validate(uuidParamSchema), controller.getLogById);

export default router;
