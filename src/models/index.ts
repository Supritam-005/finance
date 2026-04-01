import sequelize from '../config/database';
import User from './User';
import Role from './Role';
import FinancialRecord from './FinancialRecord';

const initDb = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync models - only sync in development
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('Database models synchronized.');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

export { sequelize, User, Role, FinancialRecord, initDb };
