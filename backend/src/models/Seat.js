import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Seat = sequelize.define('Seat', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  showId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  categoryId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  row: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  number: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  label: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('available', 'locked', 'booked'),
    defaultValue: 'available',
  },
  lockedBy: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  lockedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  lockExpiresAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

export default Seat;
