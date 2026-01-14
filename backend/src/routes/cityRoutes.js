import express from 'express';
import {
  getCities,
  getCityById,
  getNearestCity,
  getVenues,
  getVenueById,
} from '../controllers/cityController.js';

const router = express.Router();

router.get('/', getCities);

router.get('/nearest', getNearestCity);

router.get('/venues', getVenues);

router.get('/venues/:id', getVenueById);

router.get('/:id', getCityById);

export default router;
