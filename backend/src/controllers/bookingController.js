import { Op } from 'sequelize';
import { Booking, Event, EventShow, Seat, SeatCategory, Venue, City, PromoCode, User, sequelize } from '../models/index.js';
import { generateBookingCode, generateTransactionId, calculateDiscount, calculateTaxes, calculateConvenienceFee, addMinutes } from '../utils/helpers.js';
import { generateQRCode, generateTicketPDF } from '../services/pdfService.js';
import { sendBookingConfirmation } from '../services/emailService.js';

const SEAT_LOCK_DURATION = parseInt(process.env.SEAT_LOCK_DURATION_MINUTES) || 5;

export const lockSeats = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { showId, seatIds } = req.body;
    const userId = req.user.id;

    if (!seatIds || seatIds.length === 0) {
      return res.status(400).json({ message: 'No seats selected' });
    }

    if (seatIds.length > 10) {
      return res.status(400).json({ message: 'Maximum 10 seats allowed per booking' });
    }

    // Check if seats are available
    const seats = await Seat.findAll({
      where: { id: seatIds, showId },
      include: [{ model: SeatCategory, as: 'category' }],
      lock: true,
      transaction,
    });

    if (seats.length !== seatIds.length) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Some seats not found' });
    }

    const unavailableSeats = seats.filter(seat => {
      if (seat.status === 'booked') return true;
      if (seat.status === 'locked' && seat.lockedBy !== userId && new Date() < new Date(seat.lockExpiresAt)) {
        return true;
      }
      return false;
    });

    if (unavailableSeats.length > 0) {
      await transaction.rollback();
      return res.status(400).json({
        message: 'Some seats are not available',
        unavailableSeats: unavailableSeats.map(s => s.label),
      });
    }

    // Lock the seats
    const lockExpiresAt = addMinutes(new Date(), SEAT_LOCK_DURATION);

    await Seat.update(
      {
        status: 'locked',
        lockedBy: userId,
        lockedAt: new Date(),
        lockExpiresAt,
      },
      { where: { id: seatIds }, transaction }
    );

    await transaction.commit();

    // Calculate price
    const totalAmount = seats.reduce((sum, seat) => sum + parseFloat(seat.category.price), 0);

    res.json({
      message: 'Seats locked successfully',
      seats: seats.map(s => ({ id: s.id, label: s.label, price: s.category.price, category: s.category.name })),
      lockExpiresAt,
      totalAmount,
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Lock seats error:', error);
    res.status(500).json({ message: 'Failed to lock seats', error: error.message });
  }
};

export const unlockSeats = async (req, res) => {
  try {
    const { seatIds } = req.body;
    const userId = req.user.id;

    await Seat.update(
      {
        status: 'available',
        lockedBy: null,
        lockedAt: null,
        lockExpiresAt: null,
      },
      { where: { id: seatIds, lockedBy: userId, status: 'locked' } }
    );

    res.json({ message: 'Seats unlocked successfully' });
  } catch (error) {
    console.error('Unlock seats error:', error);
    res.status(500).json({ message: 'Failed to unlock seats' });
  }
};

export const validatePromoCode = async (req, res) => {
  try {
    const { code, eventId, amount, paymentMethod } = req.body;
    const userId = req.user.id;

    const promoCode = await PromoCode.findOne({
      where: {
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { [Op.lte]: new Date() },
        validUntil: { [Op.gte]: new Date() },
      },
    });

    if (!promoCode) {
      return res.status(400).json({ message: 'Invalid or expired promo code' });
    }

    // Check usage limit
    if (promoCode.usageLimit && promoCode.usageCount >= promoCode.usageLimit) {
      return res.status(400).json({ message: 'Promo code usage limit reached' });
    }

    // Check per-user limit
    const userUsageCount = await Booking.count({
      where: { userId, promoCodeId: promoCode.id, status: { [Op.ne]: 'cancelled' } },
    });

    if (userUsageCount >= promoCode.perUserLimit) {
      return res.status(400).json({ message: 'You have already used this promo code' });
    }

    // Check minimum purchase
    if (amount < promoCode.minPurchase) {
      return res.status(400).json({
        message: `Minimum purchase of $${promoCode.minPurchase} required`,
      });
    }

    // Check applicable categories/events
    if (promoCode.applicableEvents?.length > 0 && !promoCode.applicableEvents.includes(eventId)) {
      return res.status(400).json({ message: 'Promo code not applicable for this event' });
    }

    // Check applicable payment methods
    if (paymentMethod && promoCode.applicablePaymentMethods?.length > 0) {
      if (!promoCode.applicablePaymentMethods.includes(paymentMethod)) {
        return res.status(400).json({ message: 'Promo code not applicable for this payment method' });
      }
    }

    const discount = calculateDiscount(amount, promoCode);

    res.json({
      valid: true,
      promoCode: {
        id: promoCode.id,
        code: promoCode.code,
        name: promoCode.name,
        discountType: promoCode.discountType,
        discountValue: promoCode.discountValue,
        maxDiscount: promoCode.maxDiscount,
      },
      discount,
    });
  } catch (error) {
    console.error('Validate promo code error:', error);
    res.status(500).json({ message: 'Failed to validate promo code' });
  }
};

export const getAvailableOffers = async (req, res) => {
  try {
    const { eventId, amount } = req.query;

    const event = await Event.findByPk(eventId);

    const offers = await PromoCode.findAll({
      where: {
        isActive: true,
        validFrom: { [Op.lte]: new Date() },
        validUntil: { [Op.gte]: new Date() },
        [Op.or]: [
          { usageLimit: null },
          sequelize.literal('usage_count < usage_limit'),
        ],
      },
      attributes: ['id', 'code', 'name', 'description', 'discountType', 'discountValue', 'minPurchase', 'maxDiscount', 'termsAndConditions'],
    });

    // Filter applicable offers
    const applicableOffers = offers.filter(offer => {
      if (offer.applicableEvents?.length > 0 && !offer.applicableEvents.includes(eventId)) {
        return false;
      }
      if (event && offer.applicableCategories?.length > 0 && !offer.applicableCategories.includes(event.category)) {
        return false;
      }
      return true;
    });

    res.json({ offers: applicableOffers });
  } catch (error) {
    console.error('Get available offers error:', error);
    res.status(500).json({ message: 'Failed to fetch offers' });
  }
};

export const createBooking = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { showId, seatIds, promoCode, paymentMethod, contactEmail, contactPhone } = req.body;
    const userId = req.user.id;

    // Verify seats are locked by this user
    const seats = await Seat.findAll({
      where: {
        id: seatIds,
        showId,
        status: 'locked',
        lockedBy: userId,
      },
      include: [{ model: SeatCategory, as: 'category' }],
      lock: true,
      transaction,
    });

    if (seats.length !== seatIds.length) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Seat lock expired or seats not available' });
    }

    // Get show and event details
    const show = await EventShow.findByPk(showId, {
      include: [{
        model: Event,
        as: 'event',
        include: [{ model: Venue, as: 'venue' }]
      }],
      transaction,
    });

    if (!show) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Show not found' });
    }

    // Calculate amounts
    const totalAmount = seats.reduce((sum, seat) => sum + parseFloat(seat.category.price), 0);

    let discount = 0;
    let promoCodeId = null;

    if (promoCode) {
      const promo = await PromoCode.findOne({
        where: { code: promoCode.toUpperCase(), isActive: true },
        transaction,
      });

      if (promo) {
        discount = calculateDiscount(totalAmount, promo);
        promoCodeId = promo.id;
      }
    }

    const taxableAmount = totalAmount - discount;
    const taxes = calculateTaxes(taxableAmount);
    const convenienceFee = calculateConvenienceFee(taxableAmount);
    const finalAmount = taxableAmount + taxes + convenienceFee;

    // Simulate payment processing
    const paymentSuccess = Math.random() > 0.1; // 90% success rate for simulation

    if (!paymentSuccess) {
      // Release seats on payment failure
      await Seat.update(
        { status: 'available', lockedBy: null, lockedAt: null, lockExpiresAt: null },
        { where: { id: seatIds }, transaction }
      );
      await transaction.commit();
      return res.status(400).json({ message: 'Payment failed. Please try again.' });
    }

    // Create booking
    const bookingCode = generateBookingCode();
    const transactionId = generateTransactionId();
    const qrCode = await generateQRCode(bookingCode);

    const booking = await Booking.create({
      bookingCode,
      userId,
      eventId: show.event.id,
      showId,
      seats: seats.map(s => ({ id: s.id, label: s.label, category: s.category.name, price: s.category.price })),
      totalAmount,
      discount,
      taxes,
      convenienceFee,
      finalAmount,
      promoCodeId,
      paymentMethod,
      paymentStatus: 'completed',
      transactionId,
      status: 'confirmed',
      qrCode,
      contactEmail: contactEmail || req.user.email,
      contactPhone: contactPhone || req.user.phone,
    }, { transaction });

    // Mark seats as booked
    await Seat.update(
      { status: 'booked', lockedBy: null, lockedAt: null, lockExpiresAt: null },
      { where: { id: seatIds }, transaction }
    );

    // Update show available seats
    await show.decrement('availableSeats', { by: seatIds.length, transaction });

    // Update event bookings count
    await show.event.increment('totalBookings', { transaction });

    // Update promo code usage
    if (promoCodeId) {
      await PromoCode.increment('usageCount', { where: { id: promoCodeId }, transaction });
    }

    await transaction.commit();

    // Send confirmation email (async, don't wait)
    sendBookingConfirmation(booking, show.event, req.user).catch(console.error);

    res.status(201).json({
      message: 'Booking confirmed',
      booking: {
        ...booking.toJSON(),
        event: show.event,
        show,
      },
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Booking failed', error: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const userId = req.user.id;
    const offset = (page - 1) * limit;

    const where = { userId };

    if (status === 'upcoming') {
      where.status = 'confirmed';
    } else if (status === 'past') {
      where.status = 'completed';
    } else if (status === 'cancelled') {
      where.status = 'cancelled';
    }

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: Event,
          as: 'event',
          include: [{ model: Venue, as: 'venue', include: [{ model: City, as: 'city' }] }],
        },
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
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: { id, userId },
      include: [
        {
          model: Event,
          as: 'event',
          include: [{ model: Venue, as: 'venue', include: [{ model: City, as: 'city' }] }],
        },
        { model: EventShow, as: 'show' },
        { model: PromoCode, as: 'promoCode' },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Failed to fetch booking' });
  }
};

export const cancelBooking = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: { id, userId, status: 'confirmed' },
      include: [{ model: EventShow, as: 'show' }],
      transaction,
    });

    if (!booking) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Booking not found or already cancelled' });
    }

    // Check if cancellation is allowed (e.g., at least 24 hours before event)
    const showDateTime = new Date(`${booking.show.showDate}T${booking.show.showTime}`);
    const hoursUntilShow = (showDateTime - new Date()) / (1000 * 60 * 60);

    if (hoursUntilShow < 24) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Cancellation not allowed within 24 hours of the event' });
    }

    // Calculate refund (80% refund policy)
    const refundAmount = booking.finalAmount * 0.8;

    await booking.update({
      status: 'cancelled',
      cancellationReason: reason,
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

    res.json({
      message: 'Booking cancelled successfully',
      refundAmount,
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking' });
  }
};

export const downloadTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: { id, userId, status: 'confirmed' },
      include: [
        {
          model: Event,
          as: 'event',
          include: [{ model: Venue, as: 'venue' }],
        },
        { model: EventShow, as: 'show' },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const pdfBuffer = await generateTicketPDF(booking, booking.event, booking.show, booking.event.venue);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ticket-${booking.bookingCode}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Download ticket error:', error);
    res.status(500).json({ message: 'Failed to generate ticket' });
  }
};

export const shareTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: { id, userId, status: 'confirmed' },
      include: [
        { model: Event, as: 'event' },
        { model: EventShow, as: 'show' },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // In a real app, this would send an email with ticket details
    res.json({
      message: 'Ticket shared successfully',
      shareLink: `${process.env.FRONTEND_URL}/booking/${booking.bookingCode}`,
    });
  } catch (error) {
    console.error('Share ticket error:', error);
    res.status(500).json({ message: 'Failed to share ticket' });
  }
};
