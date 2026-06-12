import { Router } from 'express';
import { MaintenanceController } from '../controllers/maintenance.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { createMaintenanceSchema, updateMaintenanceSchema } from '../validators/maintenance.validator';

const router = Router();
const controller = new MaintenanceController();

router.use(authMiddleware);

router.get('/', requirePermission('maintenance', 'read'), controller.getMaintenanceRecords);
router.get('/:id', requirePermission('maintenance', 'read'), validate(uuidParamSchema), controller.getMaintenanceById);
router.post('/', requirePermission('maintenance', 'create'), validate(createMaintenanceSchema), controller.scheduleMaintenance);
router.put('/:id', requirePermission('maintenance', 'update'), validate(uuidParamSchema), validate(updateMaintenanceSchema), controller.updateMaintenance);
router.delete('/:id', requirePermission('maintenance', 'delete'), validate(uuidParamSchema), controller.deleteMaintenance);

export default router;
