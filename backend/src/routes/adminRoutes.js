import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import {
  getDashboardStats,
  createEvent,
  updateEvent,
  cancelEvent,
  duplicateEvent,
  getAdminEvents,
  createVenue,
  updateVenue,
  getAdminVenues,
  createCity,
  updateCity,
  createPromoCode,
  updatePromoCode,
  getAdminPromoCodes,
  getAdminBookings,
  adminCancelBooking,
  getAdminUsers,
  getUserDetails,
  toggleUserStatus,
  getSalesReport,
  getPopularEvents,
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate, isAdmin);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Events
router.get('/events', getAdminEvents);
router.post(
  '/events',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('venueId').notEmpty().withMessage('Venue is required'),
  ],
  validate,
  createEvent
);
router.put('/events/:id', updateEvent);
router.post('/events/:id/cancel', cancelEvent);
router.post('/events/:id/duplicate', duplicateEvent);

// Venues
router.get('/venues', getAdminVenues);
router.post(
  '/venues',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('cityId').notEmpty().withMessage('City is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Valid capacity is required'),
  ],
  validate,
  createVenue
);
router.put('/venues/:id', updateVenue);

// Cities
router.post(
  '/cities',
  [
    body('name').notEmpty().withMessage('City name is required'),
  ],
  validate,
  createCity
);
router.put('/cities/:id', updateCity);

// Promo Codes
router.get('/promo-codes', getAdminPromoCodes);
router.post(
  '/promo-codes',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('discountType').isIn(['percentage', 'flat']).withMessage('Valid discount type is required'),
    body('discountValue').isNumeric().withMessage('Discount value is required'),
    body('validFrom').notEmpty().withMessage('Valid from date is required'),
    body('validUntil').notEmpty().withMessage('Valid until date is required'),
  ],
  validate,
  createPromoCode
);
router.put('/promo-codes/:id', updatePromoCode);

// Bookings
router.get('/bookings', getAdminBookings);
router.post('/bookings/:id/cancel', adminCancelBooking);

// Users
router.get('/users', getAdminUsers);
router.get('/users/:id', getUserDetails);
router.post('/users/:id/toggle-status', toggleUserStatus);

// Reports
router.get('/reports/sales', getSalesReport);
router.get('/reports/popular-events', getPopularEvents);

export default router;
