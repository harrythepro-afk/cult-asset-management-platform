import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validation.middleware';
import { uuidParamSchema } from '../validators/common.validator';
import { createBookingSchema, rejectBookingSchema } from '../validators/booking.validator';

const router = Router();
const controller = new BookingController();

router.use(authMiddleware);

router.get('/', requirePermission('booking', 'read'), controller.getBookings);
router.get('/:id', requirePermission('booking', 'read'), validate(uuidParamSchema), controller.getBookingById);
router.post('/', requirePermission('booking', 'create'), validate(createBookingSchema), controller.createBooking);
router.post('/:id/approve', requirePermission('booking', 'approve'), validate(uuidParamSchema), controller.approveBooking);
router.post('/:id/reject', requirePermission('booking', 'reject'), validate(uuidParamSchema), validate(rejectBookingSchema), controller.rejectBooking);
router.post('/:id/cancel', validate(uuidParamSchema), controller.cancelBooking);

export default router;
