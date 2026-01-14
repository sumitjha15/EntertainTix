import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import {
  getEvents,
  getEventById,
  getFeaturedEvents,
  getTrendingEvents,
  getEventsByCategory,
  searchEvents,
  getShowSeats,
  getCategories,
  addReview,
  getEventReviews,
} from '../controllers/eventController.js';

const router = express.Router();

router.get('/', optionalAuth, getEvents);

router.get('/featured', optionalAuth, getFeaturedEvents);

router.get('/trending', optionalAuth, getTrendingEvents);

router.get('/categories', getCategories);

router.get('/search', optionalAuth, searchEvents);

router.get('/category/:category', optionalAuth, getEventsByCategory);

router.get('/:id', optionalAuth, getEventById);

router.get('/show/:showId/seats', getShowSeats);

router.get('/:id/reviews', getEventReviews);

router.post(
  '/:id/reviews',
  authenticate,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  validate,
  addReview
);

export default router;
