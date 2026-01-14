import { Op } from 'sequelize';
import { City, Venue } from '../models/index.js';

export const getCities = async (req, res) => {
  try {
    const { search, active = true } = req.query;

    const where = {};
    if (active === 'true' || active === true) {
      where.isActive = true;
    }
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const cities = await City.findAll({
      where,
      order: [['name', 'ASC']],
    });

    res.json({ cities });
  } catch (error) {
    console.error('Get cities error:', error);
    res.status(500).json({ message: 'Failed to fetch cities' });
  }
};

export const getCityById = async (req, res) => {
  try {
    const { id } = req.params;

    const city = await City.findByPk(id, {
      include: [{ model: Venue, as: 'venues' }],
    });

    if (!city) {
      return res.status(404).json({ message: 'City not found' });
    }

    res.json({ city });
  } catch (error) {
    console.error('Get city error:', error);
    res.status(500).json({ message: 'Failed to fetch city' });
  }
};

export const getNearestCity = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude required' });
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    const cities = await City.findAll({ where: { isActive: true } });

    // Calculate distance and find nearest city
    let nearestCity = null;
    let minDistance = Infinity;

    for (const city of cities) {
      if (city.latitude && city.longitude) {
        const distance = Math.sqrt(
          Math.pow(city.latitude - lat, 2) + Math.pow(city.longitude - lon, 2)
        );
        if (distance < minDistance) {
          minDistance = distance;
          nearestCity = city;
        }
      }
    }

    if (!nearestCity && cities.length > 0) {
      nearestCity = cities[0];
    }

    res.json({ city: nearestCity });
  } catch (error) {
    console.error('Get nearest city error:', error);
    res.status(500).json({ message: 'Failed to find nearest city' });
  }
};

export const getVenues = async (req, res) => {
  try {
    const { cityId, search } = req.query;

    const where = { isActive: true };
    if (cityId) where.cityId = cityId;
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const venues = await Venue.findAll({
      where,
      include: [{ model: City, as: 'city' }],
      order: [['name', 'ASC']],
    });

    res.json({ venues });
  } catch (error) {
    console.error('Get venues error:', error);
    res.status(500).json({ message: 'Failed to fetch venues' });
  }
};

export const getVenueById = async (req, res) => {
  try {
    const { id } = req.params;

    const venue = await Venue.findByPk(id, {
      include: [{ model: City, as: 'city' }],
    });

    if (!venue) {
      return res.status(404).json({ message: 'Venue not found' });
    }

    res.json({ venue });
  } catch (error) {
    console.error('Get venue error:', error);
    res.status(500).json({ message: 'Failed to fetch venue' });
  }
};
