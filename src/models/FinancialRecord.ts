import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

interface FinancialRecordAttributes {
  id: number;
  amount: number;
  type: TransactionType;
  category: string;
  date: Date;
  description?: string;
  createdBy: number; // User ID
  createdAt?: Date;
  updatedAt?: Date;
}

interface FinancialRecordCreationAttributes extends Optional<FinancialRecordAttributes, 'id' | 'description'> {}

class FinancialRecord extends Model<FinancialRecordAttributes, FinancialRecordCreationAttributes> implements FinancialRecordAttributes {
  public id!: number;
  public amount!: number;
  public type!: TransactionType;
  public category!: string;
  public date!: Date;
  public description!: string;
  public createdBy!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

FinancialRecord.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(TransactionType)),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'financial_records',
  }
);

export default FinancialRecord;
