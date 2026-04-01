import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as financialController from '../controllers/financialController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/Role';
import { TransactionType } from '../models/FinancialRecord';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

router.use(authenticate);

// Everyone authenticated can view
router.get('/', [
  query('startDate').optional().isDate().withMessage('Invalid start date'),
  query('endDate').optional().isDate().withMessage('Invalid end date'),
  query('type').optional().isIn(Object.values(TransactionType)).withMessage('Invalid type'),
  validateRequest
], financialController.getFinancialRecords);

// Only Admin can create, update, or delete
router.post('/', [
  authorize([UserRole.ADMIN]),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('type').isIn(Object.values(TransactionType)).withMessage('Invalid type'),
  body('category').notEmpty().withMessage('Category is required'),
  body('date').isDate().withMessage('Invalid date'),
  validateRequest
], financialController.createFinancialRecord);

router.put('/:id', [
  authorize([UserRole.ADMIN]),
  param('id').isInt().withMessage('Invalid ID'),
  body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('type').optional().isIn(Object.values(TransactionType)).withMessage('Invalid type'),
  body('date').optional().isDate().withMessage('Invalid date'),
  validateRequest
], financialController.updateFinancialRecord);

router.delete('/:id', [
  authorize([UserRole.ADMIN]),
  param('id').isInt().withMessage('Invalid ID'),
  validateRequest
], financialController.deleteFinancialRecord);

export default router;
