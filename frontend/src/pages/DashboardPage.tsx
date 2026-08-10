import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { getMonthlySummary } from '../api/transactions';
import { Card } from '../components/Card';
import { MONTH_NAMES, formatCurrency } from '../lib/format';
import { CategoryBreakdownChart } from './CategoryBreakdownChart';

const now = new Date();

export function DashboardPage() {
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data: summary, isLoading } = useQuery({
    queryKey: ['summary', month, year],
    queryFn: () => getMonthlySummary(month, year),
  });

  const balance = summary ? Number(summary.balance) : 0;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-slate-900">Resumo mensal</h1>
        <div className="flex gap-2">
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
          <input
            type="number"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      {isLoading && <p className="text-sm text-slate-500">Carregando...</p>}

      {summary && (
        <>
          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-500">Receita</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-600">{formatCurrency(summary.income)}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Despesa</p>
              <p className="mt-1 text-2xl font-semibold text-red-600">{formatCurrency(summary.expenses)}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Saldo</p>
              <p className={`mt-1 text-2xl font-semibold ${balance >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
                {formatCurrency(summary.balance)}
              </p>
            </Card>
          </div>

          <Card>
            <p className="mb-2 text-sm font-medium text-slate-700">Gastos por categoria</p>
            <CategoryBreakdownChart data={summary.expensesByCategory} />
          </Card>
        </>
      )}
    </div>
  );
}
