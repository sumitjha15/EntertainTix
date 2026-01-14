import sequelize from '../config/database.js';
import User from './User.js';
import City from './City.js';
import Venue from './Venue.js';
import Event from './Event.js';
import EventShow from './EventShow.js';
import SeatCategory from './SeatCategory.js';
import Seat from './Seat.js';
import Booking from './Booking.js';
import PromoCode from './PromoCode.js';
import Review from './Review.js';
import SearchHistory from './SearchHistory.js';
import Notification from './Notification.js';

// Define relationships
// City - Venue
City.hasMany(Venue, { foreignKey: 'cityId', as: 'venues' });
Venue.belongsTo(City, { foreignKey: 'cityId', as: 'city' });

// Venue - Event
Venue.hasMany(Event, { foreignKey: 'venueId', as: 'events' });
Event.belongsTo(Venue, { foreignKey: 'venueId', as: 'venue' });

// Event - EventShow
Event.hasMany(EventShow, { foreignKey: 'eventId', as: 'shows' });
EventShow.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// Event - SeatCategory
Event.hasMany(SeatCategory, { foreignKey: 'eventId', as: 'seatCategories' });
SeatCategory.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// EventShow - Seat
EventShow.hasMany(Seat, { foreignKey: 'showId', as: 'seats' });
Seat.belongsTo(EventShow, { foreignKey: 'showId', as: 'show' });

// SeatCategory - Seat
SeatCategory.hasMany(Seat, { foreignKey: 'categoryId', as: 'seats' });
Seat.belongsTo(SeatCategory, { foreignKey: 'categoryId', as: 'category' });

// User - Booking
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Event - Booking
Event.hasMany(Booking, { foreignKey: 'eventId', as: 'bookings' });
Booking.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// EventShow - Booking
EventShow.hasMany(Booking, { foreignKey: 'showId', as: 'bookings' });
Booking.belongsTo(EventShow, { foreignKey: 'showId', as: 'show' });

// PromoCode - Booking
PromoCode.hasMany(Booking, { foreignKey: 'promoCodeId', as: 'bookings' });
Booking.belongsTo(PromoCode, { foreignKey: 'promoCodeId', as: 'promoCode' });

// User - Review
User.hasMany(Review, { foreignKey: 'userId', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Event - Review
Event.hasMany(Review, { foreignKey: 'eventId', as: 'reviews' });
Review.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// User - SearchHistory
User.hasMany(SearchHistory, { foreignKey: 'userId', as: 'searchHistory' });
SearchHistory.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User - Notification
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User - Event (created by)
User.hasMany(Event, { foreignKey: 'createdBy', as: 'createdEvents' });
Event.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

export {
  sequelize,
  User,
  City,
  Venue,
  Event,
  EventShow,
  SeatCategory,
  Seat,
  Booking,
  PromoCode,
  Review,
  SearchHistory,
  Notification,
};
