import { Op } from 'sequelize';
import { Event, EventShow, Venue, City, SeatCategory, Seat, Review, User, sequelize } from '../models/index.js';

export const getEvents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      city,
      dateFrom,
      dateTo,
      priceMin,
      priceMax,
      language,
      genre,
      search,
      sort = 'date',
      order = 'asc',
      featured,
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { status: 'published' };
    const showWhere = { status: 'active' };

    if (category) where.category = category;
    if (language) where.language = language;
    if (genre) where.genre = { [Op.like]: `%${genre}%` };
    if (featured === 'true') where.isFeatured = true;

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    if (dateFrom) {
      showWhere.showDate = { [Op.gte]: dateFrom };
    }
    if (dateTo) {
      showWhere.showDate = { ...showWhere.showDate, [Op.lte]: dateTo };
    }

    let orderBy;
    switch (sort) {
      case 'price':
        orderBy = [['id', order.toUpperCase()]];
        break;
      case 'popularity':
        orderBy = [['totalBookings', 'DESC']];
        break;
      case 'rating':
        orderBy = [['rating', 'DESC']];
        break;
      default:
        orderBy = [[{ model: EventShow, as: 'shows' }, 'showDate', order.toUpperCase()]];
    }

    const includeOptions = [
      {
        model: Venue,
        as: 'venue',
        include: [{
          model: City,
          as: 'city',
          where: city ? { name: { [Op.like]: `%${city}%` } } : undefined,
        }],
      },
      {
        model: EventShow,
        as: 'shows',
        where: showWhere,
        required: false,
      },
      {
        model: SeatCategory,
        as: 'seatCategories',
      },
    ];

    const { count, rows: events } = await Event.findAndCountAll({
      where,
      include: includeOptions,
      limit: parseInt(limit),
      offset,
      distinct: true,
      order: orderBy,
    });

    // Filter by price if specified
    let filteredEvents = events;
    if (priceMin || priceMax) {
      filteredEvents = events.filter(event => {
        const minPrice = Math.min(...event.seatCategories.map(c => parseFloat(c.price)));
        if (priceMin && minPrice < parseFloat(priceMin)) return false;
        if (priceMax && minPrice > parseFloat(priceMax)) return false;
        return true;
      });
    }

    res.json({
      events: filteredEvents,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Failed to fetch events', error: error.message });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id, {
      include: [
        {
          model: Venue,
          as: 'venue',
          include: [{ model: City, as: 'city' }],
        },
        {
          model: EventShow,
          as: 'shows',
          where: { status: 'active' },
          required: false,
          order: [['showDate', 'ASC'], ['showTime', 'ASC']],
        },
        {
          model: SeatCategory,
          as: 'seatCategories',
        },
        {
          model: Review,
          as: 'reviews',
          include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'profilePicture'] }],
          limit: 10,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Failed to fetch event', error: error.message });
  }
};

export const getFeaturedEvents = async (req, res) => {
  try {
    const { city, limit = 10 } = req.query;

    const events = await Event.findAll({
      where: { status: 'published', isFeatured: true },
      include: [
        {
          model: Venue,
          as: 'venue',
          include: [{
            model: City,
            as: 'city',
            where: city ? { name: { [Op.like]: `%${city}%` } } : undefined,
          }],
        },
        {
          model: EventShow,
          as: 'shows',
          where: { status: 'active', showDate: { [Op.gte]: new Date() } },
          required: true,
        },
        {
          model: SeatCategory,
          as: 'seatCategories',
        },
      ],
      limit: parseInt(limit),
      order: [['totalBookings', 'DESC']],
    });

    res.json({ events });
  } catch (error) {
    console.error('Get featured events error:', error);
    res.status(500).json({ message: 'Failed to fetch featured events' });
  }
};

export const getTrendingEvents = async (req, res) => {
  try {
    const { city, limit = 10 } = req.query;

    const events = await Event.findAll({
      where: { status: 'published' },
      include: [
        {
          model: Venue,
          as: 'venue',
          include: [{
            model: City,
            as: 'city',
            where: city ? { name: { [Op.like]: `%${city}%` } } : undefined,
          }],
        },
        {
          model: EventShow,
          as: 'shows',
          where: { status: 'active', showDate: { [Op.gte]: new Date() } },
          required: true,
        },
        {
          model: SeatCategory,
          as: 'seatCategories',
        },
      ],
      limit: parseInt(limit),
      order: [['totalBookings', 'DESC']],
    });

    res.json({ events });
  } catch (error) {
    console.error('Get trending events error:', error);
    res.status(500).json({ message: 'Failed to fetch trending events' });
  }
};

export const getEventsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { city, limit = 10 } = req.query;

    const events = await Event.findAll({
      where: { status: 'published', category },
      include: [
        {
          model: Venue,
          as: 'venue',
          include: [{
            model: City,
            as: 'city',
            where: city ? { name: { [Op.like]: `%${city}%` } } : undefined,
          }],
        },
        {
          model: EventShow,
          as: 'shows',
          where: { status: 'active', showDate: { [Op.gte]: new Date() } },
          required: true,
        },
        {
          model: SeatCategory,
          as: 'seatCategories',
        },
      ],
      limit: parseInt(limit),
      order: [[{ model: EventShow, as: 'shows' }, 'showDate', 'ASC']],
    });

    res.json({ events });
  } catch (error) {
    console.error('Get events by category error:', error);
    res.status(500).json({ message: 'Failed to fetch events' });
  }
};

export const searchEvents = async (req, res) => {
  try {
    const { q, city, limit = 20 } = req.query;

    if (!q || q.length < 2) {
      return res.json({ events: [], venues: [], suggestions: [] });
    }

    const events = await Event.findAll({
      where: {
        status: 'published',
        [Op.or]: [
          { title: { [Op.like]: `%${q}%` } },
          { genre: { [Op.like]: `%${q}%` } },
          { artists: { [Op.like]: `%${q}%` } },
        ],
      },
      include: [
        {
          model: Venue,
          as: 'venue',
          include: [{
            model: City,
            as: 'city',
            where: city ? { name: { [Op.like]: `%${city}%` } } : undefined,
          }],
        },
        {
          model: SeatCategory,
          as: 'seatCategories',
        },
      ],
      limit: parseInt(limit),
    });

    const venues = await Venue.findAll({
      where: {
        name: { [Op.like]: `%${q}%` },
      },
      include: [{ model: City, as: 'city' }],
      limit: 5,
    });

    const suggestions = [
      ...events.map(e => ({ type: 'event', id: e.id, title: e.title, category: e.category })),
      ...venues.map(v => ({ type: 'venue', id: v.id, title: v.name, city: v.city?.name })),
    ];

    res.json({ events, venues, suggestions });
  } catch (error) {
    console.error('Search events error:', error);
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

export const getShowSeats = async (req, res) => {
  try {
    const { showId } = req.params;

    const show = await EventShow.findByPk(showId, {
      include: [
        {
          model: Seat,
          as: 'seats',
          include: [{ model: SeatCategory, as: 'category' }],
        },
        {
          model: Event,
          as: 'event',
          include: [{ model: SeatCategory, as: 'seatCategories' }],
        },
      ],
    });

    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    // Check for expired locks and release them
    const expiredLocks = show.seats.filter(
      seat => seat.status === 'locked' && new Date() > new Date(seat.lockExpiresAt)
    );

    for (const seat of expiredLocks) {
      await seat.update({
        status: 'available',
        lockedBy: null,
        lockedAt: null,
        lockExpiresAt: null,
      });
    }

    // Refresh seats data
    const updatedShow = await EventShow.findByPk(showId, {
      include: [
        {
          model: Seat,
          as: 'seats',
          include: [{ model: SeatCategory, as: 'category' }],
        },
        {
          model: Event,
          as: 'event',
          include: [{ model: SeatCategory, as: 'seatCategories' }],
        },
      ],
    });

    res.json({
      show: updatedShow,
      seats: updatedShow.seats,
      categories: updatedShow.event.seatCategories,
    });
  } catch (error) {
    console.error('Get show seats error:', error);
    res.status(500).json({ message: 'Failed to fetch seats', error: error.message });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = [
      { id: 'movie', name: 'Movies', icon: 'film' },
      { id: 'concert', name: 'Live Concerts', icon: 'music' },
      { id: 'sports', name: 'Sports', icon: 'trophy' },
      { id: 'theatre', name: 'Theatre & Plays', icon: 'theater-masks' },
      { id: 'comedy', name: 'Comedy Shows', icon: 'laugh' },
      { id: 'other', name: 'Other Events', icon: 'calendar' },
    ];

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
};

export const addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const review = await Review.create({
      eventId: id,
      userId: req.user.id,
      rating,
      comment,
    });

    // Update event rating
    const reviews = await Review.findAll({ where: { eventId: id } });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await event.update({
      rating: avgRating,
      totalRatings: reviews.length,
    });

    res.status(201).json({ review });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Failed to add review' });
  }
};

export const getEventReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;

    const { count, rows: reviews } = await Review.findAndCountAll({
      where: { eventId: id },
      include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'profilePicture'] }],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      reviews,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
};
