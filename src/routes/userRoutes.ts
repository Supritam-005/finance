import { Router } from 'express';
import { body, param } from 'express-validator';
import * as userController from '../controllers/userController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/Role';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

// Only Admins can manage users
router.use(authenticate, authorize([UserRole.ADMIN]));

router.get('/', userController.getAllUsers);

router.post('/', [
  body('username').notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('roleName').isIn(Object.values(UserRole)).withMessage('Invalid role'),
  validateRequest
], userController.createUser);

router.put('/:id', [
  param('id').isInt().withMessage('Invalid ID'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('roleName').optional().isIn(Object.values(UserRole)).withMessage('Invalid role'),
  validateRequest
], userController.updateUser);

router.delete('/:id', [
  param('id').isInt().withMessage('Invalid ID'),
  validateRequest
], userController.deleteUser);

export default router;
