import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const EventShow = sequelize.define('EventShow', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  eventId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  showDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  showTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  endTime: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'cancelled', 'sold_out', 'completed'),
    defaultValue: 'active',
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  totalSeats: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
});

export default EventShow;
