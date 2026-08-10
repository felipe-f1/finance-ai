import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { listAccounts } from '../api/accounts';
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
  type TransactionPayload,
} from '../api/transactions';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { MONTH_NAMES, formatCurrency, formatDate } from '../lib/format';
import type { Transaction } from '../types';
import { TransactionFormModal } from './TransactionFormModal';

const now = new Date();

export function TransactionsPage() {
  const queryClient = useQueryClient();
  const [accountFilter, setAccountFilter] = useState('');
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [editingTransaction, setEditingTransaction] = useState<Transaction | 'new' | null>(null);

  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts });

  const filters = { accountId: accountFilter || undefined, month, year };
  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => listTransactions(filters),
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.invalidateQueries({ queryKey: ['accounts'] });
    queryClient.invalidateQueries({ queryKey: ['summary'] });
  }

  const createMutation = useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      invalidate();
      setEditingTransaction(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TransactionPayload> }) => updateTransaction(id, payload),
    onSuccess: () => {
      invalidate();
      setEditingTransaction(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: invalidate,
  });

  function handleSubmit(payload: TransactionPayload) {
    if (editingTransaction && editingTransaction !== 'new') {
      updateMutation.mutate({ id: editingTransaction.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  function handleDelete(transaction: Transaction) {
    if (confirm('Excluir esta transação?')) {
      deleteMutation.mutate(transaction.id);
    }
  }

  function accountName(accountId: string) {
    return accounts?.find((account) => account.id === accountId)?.name ?? '—';
  }

  const hasAccounts = Boolean(accounts && accounts.length > 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-slate-900">Transações</h1>
        <Button onClick={() => setEditingTransaction('new')} disabled={!hasAccounts}>
          Nova transação
        </Button>
      </div>

      {!hasAccounts && (
        <Card className="mb-4 text-sm text-slate-500">Crie uma conta primeiro para lançar transações.</Card>
      )}

      <Card className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-slate-700">Conta</label>
          <select
            value={accountFilter}
            onChange={(event) => setAccountFilter(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Todas</option>
            {accounts?.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-slate-700">Mês</label>
          <select
            value={month}
            onChange={(event) => setMonth(Number(event.target.value))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          >
            {MONTH_NAMES.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-slate-700">Ano</label>
          <input
            type="number"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </Card>

      {isLoading && <p className="text-sm text-slate-500">Carregando...</p>}

      {transactions && transactions.length === 0 && (
        <Card className="text-center text-sm text-slate-500">Nenhuma transação neste período.</Card>
      )}

      <div className="flex flex-col gap-2">
        {transactions?.map((transaction) => (
          <Card key={transaction.id} className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-slate-900">
                {transaction.description || transaction.category || 'Sem descrição'}
              </p>
              <p className="text-xs text-slate-500">
                {accountName(transaction.accountId)} · {transaction.category ?? 'Sem categoria'} ·{' '}
                {formatDate(transaction.date)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`font-semibold ${transaction.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}
              >
                {transaction.type === 'INCOME' ? '+' : '-'} {formatCurrency(transaction.amount)}
              </span>
              <button
                onClick={() => setEditingTransaction(transaction)}
                className="text-sm font-medium text-violet-600 hover:underline"
              >
                Editar
              </button>
              <button
                onClick={() => handleDelete(transaction)}
                className="text-sm font-medium text-red-600 hover:underline"
              >
                Excluir
              </button>
            </div>
          </Card>
        ))}
      </div>

      {editingTransaction && accounts && (
        <TransactionFormModal
          transaction={editingTransaction === 'new' ? undefined : editingTransaction}
          accounts={accounts}
          defaultAccountId={accountFilter || undefined}
          onClose={() => setEditingTransaction(null)}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}
