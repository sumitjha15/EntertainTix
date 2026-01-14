import { Op } from 'sequelize';
import { User, Event, EventShow, Venue, City, Booking, PromoCode, SeatCategory, Seat, sequelize } from '../models/index.js';
import { generatePromoCode } from '../utils/helpers.js';

// Dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());

    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalUsers,
      totalEvents,
      activeEvents,
      totalBookings,
      todayBookings,
      weekBookings,
      monthBookings,
      totalRevenue,
      todayRevenue,
      weekRevenue,
      monthRevenue,
    ] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      Event.count(),
      Event.count({ where: { status: 'published' } }),
      Booking.count({ where: { status: { [Op.ne]: 'cancelled' } } }),
      Booking.count({ where: { createdAt: { [Op.gte]: today }, status: { [Op.ne]: 'cancelled' } } }),
      Booking.count({ where: { createdAt: { [Op.gte]: thisWeekStart }, status: { [Op.ne]: 'cancelled' } } }),
      Booking.count({ where: { createdAt: { [Op.gte]: thisMonthStart }, status: { [Op.ne]: 'cancelled' } } }),
      Booking.sum('finalAmount', { where: { paymentStatus: 'completed' } }),
      Booking.sum('finalAmount', { where: { createdAt: { [Op.gte]: today }, paymentStatus: 'completed' } }),
      Booking.sum('finalAmount', { where: { createdAt: { [Op.gte]: thisWeekStart }, paymentStatus: 'completed' } }),
      Booking.sum('finalAmount', { where: { createdAt: { [Op.gte]: thisMonthStart }, paymentStatus: 'completed' } }),
    ]);

    // Recent bookings
    const recentBookings = await Booking.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
        { model: Event, as: 'event', attributes: ['id', 'title'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    res.json({
      stats: {
        totalUsers,
        totalEvents,
        activeEvents,
        bookings: {
          total: totalBookings,
          today: todayBookings,
          thisWeek: weekBookings,
          thisMonth: monthBookings,
        },
        revenue: {
          total: totalRevenue || 0,
          today: todayRevenue || 0,
          thisWeek: weekRevenue || 0,
          thisMonth: monthRevenue || 0,
        },
      },
      recentBookings,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
};

// Event Management
export const createEvent = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const {
      title,
      description,
      category,
      genre,
      language,
      duration,
      ageRestriction,
      artists,
      images,
      posterUrl,
      trailerUrl,
      termsAndConditions,
      venueId,
      isFeatured,
      status,
      shows,
      seatCategories,
    } = req.body;

    const event = await Event.create({
      title,
      description,
      category,
      genre,
      language,
      duration,
      ageRestriction,
      artists,
      images,
      posterUrl,
      trailerUrl,
      termsAndConditions,
      venueId,
      isFeatured: isFeatured || false,
      status: status || 'draft',
      createdBy: req.user.id,
    }, { transaction });

    // Create seat categories
    const categories = [];
    for (const cat of seatCategories || []) {
      const category = await SeatCategory.create({
        eventId: event.id,
        name: cat.name,
        price: cat.price,
        color: cat.color,
        totalSeats: cat.totalSeats,
      }, { transaction });
      categories.push(category);
    }

    // Create shows and seats
    for (const show of shows || []) {
      const eventShow = await EventShow.create({
        eventId: event.id,
        showDate: show.showDate,
        showTime: show.showTime,
        endTime: show.endTime,
        totalSeats: categories.reduce((sum, c) => sum + c.totalSeats, 0),
        availableSeats: categories.reduce((sum, c) => sum + c.totalSeats, 0),
      }, { transaction });

      // Create seats for each category
      for (const category of categories) {
        const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        const seatsPerRow = Math.ceil(category.totalSeats / rows.length);
        let seatCount = 0;

        for (const row of rows) {
          for (let num = 1; num <= seatsPerRow && seatCount < category.totalSeats; num++) {
            await Seat.create({
              showId: eventShow.id,
              categoryId: category.id,
              row,
              number: num,
              label: `${row}${num}`,
            }, { transaction });
            seatCount++;
          }
        }
      }
    }

    await transaction.commit();

    const createdEvent = await Event.findByPk(event.id, {
      include: [
        { model: Venue, as: 'venue' },
        { model: EventShow, as: 'shows' },
        { model: SeatCategory, as: 'seatCategories' },
      ],
    });

    res.status(201).json({ message: 'Event created successfully', event: createdEvent });
  } catch (error) {
    await transaction.rollback();
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Failed to create event', error: error.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Don't allow updating certain fields if bookings exist
    const hasBookings = await Booking.count({ where: { eventId: id, status: { [Op.ne]: 'cancelled' } } });
    if (hasBookings > 0) {
      delete updates.venueId;
      delete updates.seatCategories;
    }

    await event.update(updates);

    const updatedEvent = await Event.findByPk(id, {
      include: [
        { model: Venue, as: 'venue' },
        { model: EventShow, as: 'shows' },
        { model: SeatCategory, as: 'seatCategories' },
      ],
    });

    res.json({ message: 'Event updated successfully', event: updatedEvent });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Failed to update event' });
  }
};

export const cancelEvent = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { reason } = req.body;

    const event = await Event.findByPk(id, { transaction });
    if (!event) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Event not found' });
    }

    await event.update({ status: 'cancelled' }, { transaction });

    // Cancel all shows
    await EventShow.update(
      { status: 'cancelled' },
      { where: { eventId: id }, transaction }
    );

    // Cancel all bookings and issue refunds
    const bookings = await Booking.findAll({
      where: { eventId: id, status: 'confirmed' },
      transaction,
    });

    for (const booking of bookings) {
      await booking.update({
        status: 'cancelled',
        cancellationReason: `Event cancelled: ${reason}`,
        cancelledAt: new Date(),
        refundAmount: booking.finalAmount,
        paymentStatus: 'refunded',
      }, { transaction });
    }

    await transaction.commit();

    res.json({
      message: 'Event cancelled successfully',
      cancelledBookings: bookings.length,
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Cancel event error:', error);
    res.status(500).json({ message: 'Failed to cancel event' });
  }
};

export const duplicateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id, {
      include: [{ model: SeatCategory, as: 'seatCategories' }],
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const newEvent = await Event.create({
      title: `${event.title} (Copy)`,
      description: event.description,
      category: event.category,
      genre: event.genre,
      language: event.language,
      duration: event.duration,
      ageRestriction: event.ageRestriction,
      artists: event.artists,
      images: event.images,
      posterUrl: event.posterUrl,
      trailerUrl: event.trailerUrl,
      termsAndConditions: event.termsAndConditions,
      venueId: event.venueId,
      status: 'draft',
      createdBy: req.user.id,
    });

    // Copy seat categories
    for (const cat of event.seatCategories) {
      await SeatCategory.create({
        eventId: newEvent.id,
        name: cat.name,
        price: cat.price,
        color: cat.color,
        totalSeats: cat.totalSeats,
      });
    }

    res.status(201).json({ message: 'Event duplicated successfully', event: newEvent });
  } catch (error) {
    console.error('Duplicate event error:', error);
    res.status(500).json({ message: 'Failed to duplicate event' });
  }
};

export const getAdminEvents = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category, search } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (search) {
      where.title = { [Op.like]: `%${search}%` };
    }

    const { count, rows: events } = await Event.findAndCountAll({
      where,
      include: [
        { model: Venue, as: 'venue', include: [{ model: City, as: 'city' }] },
        { model: EventShow, as: 'shows' },
        { model: SeatCategory, as: 'seatCategories' },
      ],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      events,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get admin events error:', error);
    res.status(500).json({ message: 'Failed to fetch events' });
  }
};

// Venue Management
export const createVenue = async (req, res) => {
  try {
    const { name, address, cityId, capacity, seatMapConfig, amenities, latitude, longitude, images } = req.body;

    const venue = await Venue.create({
      name,
      address,
      cityId,
      capacity,
      seatMapConfig,
      amenities,
      latitude,
      longitude,
      images,
    });

    const createdVenue = await Venue.findByPk(venue.id, {
      include: [{ model: City, as: 'city' }],
    });

    res.status(201).json({ message: 'Venue created successfully', venue: createdVenue });
  } catch (error) {
    console.error('Create venue error:', error);
    res.status(500).json({ message: 'Failed to create venue' });
  }
};

export const updateVenue = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const venue = await Venue.findByPk(id);
    if (!venue) {
      return res.status(404).json({ message: 'Venue not found' });
    }

    await venue.update(updates);

    const updatedVenue = await Venue.findByPk(id, {
      include: [{ model: City, as: 'city' }],
    });

    res.json({ message: 'Venue updated successfully', venue: updatedVenue });
  } catch (error) {
    console.error('Update venue error:', error);
    res.status(500).json({ message: 'Failed to update venue' });
  }
};

export const getAdminVenues = async (req, res) => {
  try {
    const { page = 1, limit = 20, cityId, search } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (cityId) where.cityId = cityId;
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const { count, rows: venues } = await Venue.findAndCountAll({
      where,
      include: [{ model: City, as: 'city' }],
      limit: parseInt(limit),
      offset,
      order: [['name', 'ASC']],
    });

    res.json({
      venues,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get admin venues error:', error);
    res.status(500).json({ message: 'Failed to fetch venues' });
  }
};

// City Management
export const createCity = async (req, res) => {
  try {
    const { name, state, country, latitude, longitude } = req.body;

    const city = await City.create({ name, state, country, latitude, longitude });

    res.status(201).json({ message: 'City created successfully', city });
  } catch (error) {
    console.error('Create city error:', error);
    res.status(500).json({ message: 'Failed to create city' });
  }
};

export const updateCity = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const city = await City.findByPk(id);
    if (!city) {
      return res.status(404).json({ message: 'City not found' });
    }

    await city.update(updates);

    res.json({ message: 'City updated successfully', city });
  } catch (error) {
    console.error('Update city error:', error);
    res.status(500).json({ message: 'Failed to update city' });
  }
};

// Promo Code Management
export const createPromoCode = async (req, res) => {
  try {
    const {
      code,
      name,
      description,
      discountType,
      discountValue,
      minPurchase,
      maxDiscount,
      validFrom,
      validUntil,
      usageLimit,
      perUserLimit,
      applicableCategories,
      applicableEvents,
      applicablePaymentMethods,
      termsAndConditions,
    } = req.body;

    const promoCode = await PromoCode.create({
      code: code?.toUpperCase() || generatePromoCode(),
      name,
      description,
      discountType,
      discountValue,
      minPurchase: minPurchase || 0,
      maxDiscount,
      validFrom,
      validUntil,
      usageLimit,
      perUserLimit: perUserLimit || 1,
      applicableCategories,
      applicableEvents,
      applicablePaymentMethods,
      termsAndConditions,
    });

    res.status(201).json({ message: 'Promo code created successfully', promoCode });
  } catch (error) {
    console.error('Create promo code error:', error);
    res.status(500).json({ message: 'Failed to create promo code', error: error.message });
  }
};

export const updatePromoCode = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const promoCode = await PromoCode.findByPk(id);
    if (!promoCode) {
      return res.status(404).json({ message: 'Promo code not found' });
    }

    await promoCode.update(updates);

    res.json({ message: 'Promo code updated successfully', promoCode });
  } catch (error) {
    console.error('Update promo code error:', error);
    res.status(500).json({ message: 'Failed to update promo code' });
  }
};

export const getAdminPromoCodes = async (req, res) => {
  try {
    const { page = 1, limit = 20, active } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (active === 'true') {
      where.isActive = true;
      where.validUntil = { [Op.gte]: new Date() };
    }

    const { count, rows: promoCodes } = await PromoCode.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      promoCodes,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get admin promo codes error:', error);
    res.status(500).json({ message: 'Failed to fetch promo codes' });
  }
};

// Booking Management
export const getAdminBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search, eventId, dateFrom, dateTo } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (eventId) where.eventId = eventId;
    if (search) {
      where[Op.or] = [
        { bookingCode: { [Op.like]: `%${search}%` } },
        { contactEmail: { [Op.like]: `%${search}%` } },
      ];
    }
    if (dateFrom) where.createdAt = { [Op.gte]: dateFrom };
    if (dateTo) where.createdAt = { ...where.createdAt, [Op.lte]: dateTo };

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'phone'] },
        { model: Event, as: 'event', attributes: ['id', 'title', 'category'] },
        { model: EventShow, as: 'show' },
      ],
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      bookings,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get admin bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

export const adminCancelBooking = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { reason, fullRefund = true } = req.body;

    const booking = await Booking.findByPk(id, {
      include: [{ model: EventShow, as: 'show' }],
      transaction,
    });

    if (!booking) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Booking not found' });
    }

    const refundAmount = fullRefund ? booking.finalAmount : booking.finalAmount * 0.8;

    await booking.update({
      status: 'cancelled',
      cancellationReason: `Admin cancelled: ${reason}`,
      cancelledAt: new Date(),
      refundAmount,
      paymentStatus: 'refunded',
    }, { transaction });

    // Release seats
    const seatIds = booking.seats.map(s => s.id);
    await Seat.update(
      { status: 'available' },
      { where: { id: seatIds }, transaction }
    );

    // Update show available seats
    await booking.show.increment('availableSeats', { by: seatIds.length, transaction });

    await transaction.commit();

    res.json({ message: 'Booking cancelled successfully', refundAmount });
  } catch (error) {
    await transaction.rollback();
    console.error('Admin cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking' });
  }
};

// User Management
export const getAdminUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, active } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (role) where.role = role;
    if (active !== undefined) where.isActive = active === 'true';
    if (search) {
      where[Op.or] = [
        { email: { [Op.like]: `%${search}%` } },
        { fullName: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'refreshToken', 'passwordResetToken', 'passwordResetExpires'] },
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      users,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get admin users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

export const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password', 'refreshToken', 'passwordResetToken', 'passwordResetExpires'] },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const bookings = await Booking.findAll({
      where: { userId: id },
      include: [{ model: Event, as: 'event', attributes: ['id', 'title'] }],
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    res.json({ user, bookings });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'super_admin') {
      return res.status(403).json({ message: 'Cannot modify super admin' });
    }

    await user.update({ isActive: !user.isActive });

    res.json({
      message: `User ${user.isActive ? 'enabled' : 'disabled'} successfully`,
      user,
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Failed to update user' });
  }
};

// Reports
export const getSalesReport = async (req, res) => {
  try {
    const { dateFrom, dateTo, eventId, groupBy = 'day' } = req.query;

    const where = { paymentStatus: 'completed' };
    if (dateFrom) where.createdAt = { [Op.gte]: dateFrom };
    if (dateTo) where.createdAt = { ...where.createdAt, [Op.lte]: dateTo };
    if (eventId) where.eventId = eventId;

    const bookings = await Booking.findAll({
      where,
      include: [{ model: Event, as: 'event', attributes: ['id', 'title', 'category'] }],
      attributes: [
        'id',
        'finalAmount',
        'createdAt',
        'eventId',
      ],
      order: [['createdAt', 'ASC']],
    });

    // Group by date
    const salesByDate = {};
    for (const booking of bookings) {
      const date = booking.createdAt.toISOString().split('T')[0];
      if (!salesByDate[date]) {
        salesByDate[date] = { date, count: 0, revenue: 0 };
      }
      salesByDate[date].count++;
      salesByDate[date].revenue += parseFloat(booking.finalAmount);
    }

    // Group by event
    const salesByEvent = {};
    for (const booking of bookings) {
      const eventId = booking.eventId;
      if (!salesByEvent[eventId]) {
        salesByEvent[eventId] = {
          eventId,
          title: booking.event?.title,
          category: booking.event?.category,
          count: 0,
          revenue: 0,
        };
      }
      salesByEvent[eventId].count++;
      salesByEvent[eventId].revenue += parseFloat(booking.finalAmount);
    }

    res.json({
      byDate: Object.values(salesByDate),
      byEvent: Object.values(salesByEvent).sort((a, b) => b.revenue - a.revenue),
      total: {
        bookings: bookings.length,
        revenue: bookings.reduce((sum, b) => sum + parseFloat(b.finalAmount), 0),
      },
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({ message: 'Failed to generate report' });
  }
};

export const getPopularEvents = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const events = await Event.findAll({
      attributes: ['id', 'title', 'category', 'posterUrl', 'totalBookings', 'rating'],
      order: [['totalBookings', 'DESC']],
      limit: parseInt(limit),
    });

    res.json({ events });
  } catch (error) {
    console.error('Get popular events error:', error);
    res.status(500).json({ message: 'Failed to fetch popular events' });
  }
};
