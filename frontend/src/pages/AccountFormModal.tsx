import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { AccountPayload } from '../api/accounts';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import type { Account } from '../types';

const accountSchema = z.object({
  name: z.string().min(1, 'Informe o nome da conta.'),
  color: z.string().optional(),
  icon: z.string().optional(),
});

type AccountForm = z.infer<typeof accountSchema>;

interface AccountFormModalProps {
  account?: Account;
  onClose: () => void;
  onSubmit: (payload: AccountPayload) => void;
  isSubmitting: boolean;
}

export function AccountFormModal({ account, onClose, onSubmit, isSubmitting }: AccountFormModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AccountForm>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: account?.name ?? '',
      color: account?.color ?? '#8A05BE',
      icon: account?.icon ?? '',
    },
  });

  function submit(data: AccountForm) {
    onSubmit({
      name: data.name,
      color: data.color || undefined,
      icon: data.icon || undefined,
    });
  }

  return (
    <Modal title={account ? 'Editar conta' : 'Nova conta'} onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <Input label="Nome" placeholder="Nubank" error={errors.name?.message} {...register('name')} />
        <div className="flex items-end gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="color" className="text-sm font-medium text-slate-700">
              Cor
            </label>
            <input
              id="color"
              type="color"
              className="h-10 w-16 cursor-pointer rounded-lg border border-slate-300"
              {...register('color')}
            />
          </div>
          <div className="flex-1">
            <Input label="Ícone (opcional)" placeholder="credit-card" {...register('icon')} />
          </div>
        </div>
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
