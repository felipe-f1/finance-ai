import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { createAccount, deleteAccount, listAccounts, updateAccount, type AccountPayload } from '../api/accounts';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { formatCurrency } from '../lib/format';
import type { Account } from '../types';
import { AccountFormModal } from './AccountFormModal';

export function AccountsPage() {
  const queryClient = useQueryClient();
  const { data: accounts, isLoading } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts });
  const [editingAccount, setEditingAccount] = useState<Account | 'new' | null>(null);

  const createMutation = useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      setEditingAccount(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AccountPayload }) => updateAccount(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      setEditingAccount(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  function handleSubmit(payload: AccountPayload) {
    if (editingAccount && editingAccount !== 'new') {
      updateMutation.mutate({ id: editingAccount.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  function handleDelete(account: Account) {
    if (confirm(`Excluir a conta "${account.name}"? As transações dela também serão removidas.`)) {
      deleteMutation.mutate(account.id);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Contas</h1>
        <Button onClick={() => setEditingAccount('new')}>Nova conta</Button>
      </div>

      {isLoading && <p className="text-sm text-slate-500">Carregando...</p>}

      {accounts && accounts.length === 0 && (
        <Card className="text-center text-sm text-slate-500">Nenhuma conta cadastrada ainda.</Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accounts?.map((account) => (
          <Card key={account.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: account.color ?? '#94a3b8' }}
                  aria-hidden
                />
                <span className="font-medium text-slate-900">{account.name}</span>
              </div>
            </div>
            <span className="text-2xl font-semibold text-slate-900">{formatCurrency(account.balance)}</span>
            <div className="mt-2 flex gap-2 text-sm">
              <button onClick={() => setEditingAccount(account)} className="font-medium text-violet-600 hover:underline">
                Editar
              </button>
              <button onClick={() => handleDelete(account)} className="font-medium text-red-600 hover:underline">
                Excluir
              </button>
            </div>
          </Card>
        ))}
      </div>

      {editingAccount && (
        <AccountFormModal
          account={editingAccount === 'new' ? undefined : editingAccount}
          onClose={() => setEditingAccount(null)}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}
