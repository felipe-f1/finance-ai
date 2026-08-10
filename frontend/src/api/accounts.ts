import { apiClient } from './client';
import type { Account } from '../types';

export interface AccountPayload {
  name: string;
  color?: string;
  icon?: string;
}

export async function listAccounts() {
  const { data } = await apiClient.get<Account[]>('/accounts');
  return data;
}

export async function createAccount(payload: AccountPayload) {
  const { data } = await apiClient.post<Account>('/accounts', payload);
  return data;
}

export async function updateAccount(id: string, payload: Partial<AccountPayload>) {
  const { data } = await apiClient.patch<Account>(`/accounts/${id}`, payload);
  return data;
}

export async function deleteAccount(id: string) {
  await apiClient.delete(`/accounts/${id}`);
}
