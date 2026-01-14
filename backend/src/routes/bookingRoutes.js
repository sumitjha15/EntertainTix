import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import {
  lockSeats,
  unlockSeats,
  validatePromoCode,
  getAvailableOffers,
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  downloadTicket,
  shareTicket,
} from '../controllers/bookingController.js';

const router = express.Router();

router.post(
  '/lock-seats',
  authenticate,
  [
    body('showId').notEmpty().withMessage('Show ID is required'),
    body('seatIds').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
  ],
  validate,
  lockSeats
);

router.post('/unlock-seats', authenticate, unlockSeats);

router.post(
  '/validate-promo',
  authenticate,
  [
    body('code').notEmpty().withMessage('Promo code is required'),
    body('amount').isNumeric().withMessage('Amount is required'),
  ],
  validate,
  validatePromoCode
);

router.get('/offers', authenticate, getAvailableOffers);

router.post(
  '/',
  authenticate,
  [
    body('showId').notEmpty().withMessage('Show ID is required'),
    body('seatIds').isArray({ min: 1 }).withMessage('At least one seat must be selected'),
    body('paymentMethod').notEmpty().withMessage('Payment method is required'),
    body('contactEmail').isEmail().withMessage('Valid contact email is required'),
  ],
  validate,
  createBooking
);

router.get('/', authenticate, getMyBookings);

router.get('/:id', authenticate, getBookingById);

router.post('/:id/cancel', authenticate, cancelBooking);

router.get('/:id/download', authenticate, downloadTicket);

router.post('/:id/share', authenticate, shareTicket);

export default router;
