import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/Role';

const router = Router();

// Analysts and Admins can view dashboard summaries
router.get('/summary', authenticate, authorize([UserRole.ANALYST, UserRole.ADMIN]), dashboardController.getDashboardSummary);

export default router;
