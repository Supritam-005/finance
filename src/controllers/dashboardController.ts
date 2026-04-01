import { Request, Response } from 'express';
import { FinancialRecord } from '../models';
import { sequelize } from '../models';
import { Op } from 'sequelize';
import { TransactionType } from '../models/FinancialRecord';

export const getDashboardSummary = async (req: Request, res: Response) => {
  try {
    const totalIncome = await FinancialRecord.sum('amount', { where: { type: TransactionType.INCOME } }) || 0;
    const totalExpenses = await FinancialRecord.sum('amount', { where: { type: TransactionType.EXPENSE } }) || 0;
    const netBalance = totalIncome - totalExpenses;

    const categoryTotals = await FinancialRecord.findAll({
      attributes: [
        'category',
        'type',
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      group: ['category', 'type']
    });

    const recentActivity = await FinancialRecord.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']]
    });

    // Monthly Trends (simplified for SQLite)
    const monthlyTrends = await FinancialRecord.findAll({
      attributes: [
        [sequelize.fn('strftime', '%Y-%m', sequelize.col('date')), 'month'],
        'type',
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      group: [sequelize.fn('strftime', '%Y-%m', sequelize.col('date')), 'type'],
      order: [[sequelize.fn('strftime', '%Y-%m', sequelize.col('date')), 'ASC']]
    });

    res.json({
      summary: {
        totalIncome,
        totalExpenses,
        netBalance,
      },
      categoryTotals,
      recentActivity,
      monthlyTrends
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching dashboard summary' });
  }
};
