import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import assetRoutes from './asset.routes';
import categoryRoutes from './category.routes';
import locationRoutes from './location.routes';
import vendorRoutes from './vendor.routes';
import departmentRoutes from './department.routes';
import bookingRoutes from './booking.routes';
import issueRoutes from './issue.routes';
import returnRoutes from './return.routes';
import maintenanceRoutes from './maintenance.routes';
import analyticsRoutes from './analytics.routes';
import notificationRoutes from './notification.routes';
import auditLogRoutes from './auditLog.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/assets', assetRoutes);
router.use('/categories', categoryRoutes);
router.use('/locations', locationRoutes);
router.use('/vendors', vendorRoutes);
router.use('/departments', departmentRoutes);
router.use('/bookings', bookingRoutes);
router.use('/issues', issueRoutes);
router.use('/returns', returnRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/audit-logs', auditLogRoutes);

export default router;
