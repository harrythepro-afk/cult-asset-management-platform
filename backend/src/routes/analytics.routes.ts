import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();
const controller = new AnalyticsController();

router.use(authMiddleware);

router.get('/', requirePermission('analytics', 'read'), controller.getDashboardStats);

export default router;
