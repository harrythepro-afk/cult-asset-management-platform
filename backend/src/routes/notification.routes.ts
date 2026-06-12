import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';

const router = Router();
const controller = new NotificationController();

router.use(authMiddleware);

router.get('/', controller.getNotifications);
router.put('/read-all', controller.markAllAsRead);
router.put('/:id/read', validate(uuidParamSchema), controller.markAsRead);
router.delete('/:id', validate(uuidParamSchema), controller.deleteNotification);

export default router;
