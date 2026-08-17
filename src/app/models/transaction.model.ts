export type TransactionType = 'income' | 'expense';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Education',
  'Other',
] as const;

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Other',
] as const;

export interface Transaction {
  id?: number;
  type: TransactionType;
  category: string;
  amount: number;
  date: string; // ISO date string, e.g. 2026-08-17
  description?: string;
}
