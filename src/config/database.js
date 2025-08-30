import { Sequelize } from 'sequelize';
import path from 'path';

// Use persistent volume for Railway
const dbPath = process.env.DATABASE_PATH || './database/duemate.db';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath, // SQLite database file
  logging: process.env.NODE_ENV === 'development' ? console.log : false, // Show SQL in development
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

export default sequelize;
