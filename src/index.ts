import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb, Role, User } from './models';
import { UserRole } from './models/Role';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import financialRoutes from './routes/financialRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Seed data function
const seedData = async () => {
  try {
    // Create roles
    for (const roleName of Object.values(UserRole)) {
      await Role.findOrCreate({ where: { name: roleName } });
    }

    // Create default admin user
    const adminRole = await Role.findOne({ where: { name: UserRole.ADMIN } });
    if (adminRole) {
      await User.findOrCreate({
        where: { username: 'admin' },
        defaults: {
          username: 'admin',
          email: 'admin@finance.com',
          password: 'adminpassword', // This will be hashed by the model hook
          roleId: adminRole.id,
          status: 'active'
        }
      });
    }

    // Create default analyst user
    const analystRole = await Role.findOne({ where: { name: UserRole.ANALYST } });
    if (analystRole) {
      await User.findOrCreate({
        where: { username: 'analyst' },
        defaults: {
          username: 'analyst',
          email: 'analyst@finance.com',
          password: 'analystpassword',
          roleId: analystRole.id,
          status: 'active'
        }
      });
    }

    // Create default viewer user
    const viewerRole = await Role.findOne({ where: { name: UserRole.VIEWER } });
    if (viewerRole) {
      await User.findOrCreate({
        where: { username: 'viewer' },
        defaults: {
          username: 'viewer',
          email: 'viewer@finance.com',
          password: 'viewerpassword',
          roleId: viewerRole.id,
          status: 'active'
        }
      });
    }

    console.log('Seed data initialized.');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling
app.use(errorHandler);

// Start server
const startServer = async () => {
  await initDb();
  await seedData();
  
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
