import { apiClient } from './client';
import type { MonthlySummary, Transaction, TransactionType } from '../types';

export interface TransactionPayload {
  type: TransactionType;
  amount: number;
  description?: string;
  category?: string;
  date?: string;
  accountId: string;
}

export interface TransactionFilters {
  accountId?: string;
  month?: number;
  year?: number;
}

export async function listTransactions(filters: TransactionFilters = {}) {
  const { data } = await apiClient.get<Transaction[]>('/transactions', { params: filters });
  return data;
}

export async function createTransaction(payload: TransactionPayload) {
  const { data } = await apiClient.post<Transaction>('/transactions', payload);
  return data;
}

export async function updateTransaction(id: string, payload: Partial<Omit<TransactionPayload, 'accountId'>>) {
  const { data } = await apiClient.patch<Transaction>(`/transactions/${id}`, payload);
  return data;
}

export async function deleteTransaction(id: string) {
  await apiClient.delete(`/transactions/${id}`);
}

export async function getMonthlySummary(month: number, year: number) {
  const { data } = await apiClient.get<MonthlySummary>('/transactions/summary', { params: { month, year } });
  return data;
}
