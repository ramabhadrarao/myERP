require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'rbac_db',
  process.env.DB_USER || 'ramabhadrarao',
  process.env.DB_PASSWORD || 'nihita1981',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
  }
);

// Database initialization function
const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Sync database
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');

    // Seed admin user
    const seedAdminUser = require('../seeders/adminUser');
    await seedAdminUser();
    
    console.log('Database initialization completed.');
  } catch (error) {
    console.error('Unable to initialize database:', error);
    throw error;
  }
};

module.exports = { sequelize, initializeDatabase };