import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { TransactionPayload } from '../api/transactions';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import type { Account, Transaction } from '../types';

const transactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive('Informe um valor maior que zero.'),
  description: z.string().optional(),
  category: z.string().optional(),
  date: z.string().optional(),
  accountId: z.string().min(1, 'Selecione uma conta.'),
});

type TransactionForm = z.infer<typeof transactionSchema>;

interface TransactionFormModalProps {
  transaction?: Transaction;
  accounts: Account[];
  defaultAccountId?: string;
  onClose: () => void;
  onSubmit: (payload: TransactionPayload) => void;
  isSubmitting: boolean;
}

function toDateInputValue(value?: string) {
  if (!value) return new Date().toISOString().slice(0, 10);
  return value.slice(0, 10);
}

export function TransactionFormModal({
  transaction,
  accounts,
  defaultAccountId,
  onClose,
  onSubmit,
  isSubmitting,
}: TransactionFormModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.type ?? 'EXPENSE',
      amount: transaction ? Number(transaction.amount) : undefined,
      description: transaction?.description ?? '',
      category: transaction?.category ?? '',
      date: toDateInputValue(transaction?.date),
      accountId: transaction?.accountId ?? defaultAccountId ?? accounts[0]?.id ?? '',
    },
  });

  const type = watch('type');

  function submit(data: TransactionForm) {
    onSubmit({
      type: data.type,
      amount: data.amount,
      description: data.description || undefined,
      category: data.category || undefined,
      date: data.date ? new Date(data.date).toISOString() : undefined,
      accountId: data.accountId,
    });
  }

  return (
    <Modal title={transaction ? 'Editar transação' : 'Nova transação'} onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setValue('type', 'EXPENSE')}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
              type === 'EXPENSE' ? 'border-red-400 bg-red-50 text-red-700' : 'border-slate-300 text-slate-500'
            }`}
          >
            Despesa
          </button>
          <button
            type="button"
            onClick={() => setValue('type', 'INCOME')}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
              type === 'INCOME' ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'border-slate-300 text-slate-500'
            }`}
          >
            Receita
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="accountId" className="text-sm font-medium text-slate-700">
            Conta
          </label>
          <select
            id="accountId"
            disabled={Boolean(transaction)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 disabled:bg-slate-100"
            {...register('accountId')}
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
          {errors.accountId && <span className="text-xs text-red-600">{errors.accountId.message}</span>}
        </div>

        <Input
          label="Valor"
          type="number"
          step="0.01"
          min="0"
          error={errors.amount?.message}
          {...register('amount', { valueAsNumber: true })}
        />
        <Input label="Categoria" placeholder="Alimentação" {...register('category')} />
        <Input label="Descrição" placeholder="Supermercado" {...register('description')} />
        <Input label="Data" type="date" error={errors.date?.message} {...register('date')} />

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
