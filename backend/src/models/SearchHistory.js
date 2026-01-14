import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SearchHistory = sequelize.define('SearchHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  searchTerm: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  searchType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

export default SearchHistory;
