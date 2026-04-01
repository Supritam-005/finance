import { Request, Response } from 'express';
import { FinancialRecord } from '../models';
import { Op } from 'sequelize';

export const getFinancialRecords = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, category, type } = req.query;

    const where: any = {};
    if (startDate && endDate) {
      where.date = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      where.date = { [Op.gte]: startDate };
    } else if (endDate) {
      where.date = { [Op.lte]: endDate };
    }

    if (category) where.category = category;
    if (type) where.type = type;

    const records = await FinancialRecord.findAll({ 
      where,
      order: [['date', 'DESC']]
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching records' });
  }
};

export const createFinancialRecord = async (req: Request, res: Response) => {
  try {
    const { amount, type, category, date, description } = req.body;
    const userId = req.user!.userId;

    const record = await FinancialRecord.create({
      amount,
      type,
      category,
      date,
      description,
      createdBy: userId,
    });

    res.status(201).json(record);
  } catch (error: any) {
    res.status(400).json({ message: 'Error creating record', error: error.message });
  }
};

export const updateFinancialRecord = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, type, category, date, description } = req.body;

    const record = await FinancialRecord.findByPk(id);
    if (!record) return res.status(404).json({ message: 'Record not found' });

    if (amount !== undefined) record.amount = amount;
    if (type) record.type = type;
    if (category) record.category = category;
    if (date) record.date = date;
    if (description !== undefined) record.description = description;

    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: 'Error updating record' });
  }
};

export const deleteFinancialRecord = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const record = await FinancialRecord.findByPk(id);
    if (!record) return res.status(404).json({ message: 'Record not found' });

    await record.destroy();
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting record' });
  }
};
