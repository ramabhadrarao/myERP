const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FieldRule = sequelize.define('FieldRule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  resource: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fieldName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  condition: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  canRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  canWrite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

module.exports = FieldRule;