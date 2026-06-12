import { Response } from 'express';
import { BookingService } from '../services/booking.service';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';
import { parsePaginationParams, parseSearchParams } from '../utils/helpers';
import { BookingStatus } from '@prisma/client';

export class BookingController {
  private bookingService = new BookingService();

  getBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePaginationParams(req.query as any);
    const { search, sortBy, sortOrder } = parseSearchParams(req.query as any);
    const requesterId = req.query.requesterId as string | undefined;
    const status = req.query.status as BookingStatus | undefined;
    const assetId = req.query.assetId as string | undefined;

    const { data, total } = await this.bookingService.getBookings({
      skip,
      take: limit,
      search,
      sortBy,
      sortOrder,
      requesterId,
      status,
      assetId,
    });

    return ApiResponse.paginated(res, data, total, page, limit, 'Bookings retrieved successfully');
  });

  getBookingById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const booking = await this.bookingService.getBookingById(req.params.id);
    return ApiResponse.success(res, booking, 'Booking retrieved successfully');
  });

  createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
    const requesterId = req.user!.id;
    const booking = await this.bookingService.createBooking(req.body, requesterId);
    return ApiResponse.created(res, booking, 'Booking request submitted successfully');
  });

  approveBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
    const approverId = req.user!.id;
    const booking = await this.bookingService.approveBooking(req.params.id, approverId);
    return ApiResponse.success(res, booking, 'Booking approved successfully');
  });

  rejectBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
    const approverId = req.user!.id;
    const booking = await this.bookingService.rejectBooking(
      req.params.id,
      req.body.rejectionNote,
      approverId
    );
    return ApiResponse.success(res, booking, 'Booking rejected successfully');
  });

  cancelBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const booking = await this.bookingService.cancelBooking(req.params.id, userId, userRole);
    return ApiResponse.success(res, booking, 'Booking cancelled successfully');
  });
}
