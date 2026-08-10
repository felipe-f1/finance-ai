export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Account {
  id: string;
  name: string;
  balance: string;
  color: string | null;
  icon: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: string;
  description: string | null;
  category: string | null;
  date: string;
  accountId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlySummary {
  month: number;
  year: number;
  income: string;
  expenses: string;
  balance: string;
  expensesByCategory: { category: string; amount: string }[];
}
