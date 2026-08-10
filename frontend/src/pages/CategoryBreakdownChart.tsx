import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency } from '../lib/format';

const BAR_COLOR = '#7c3aed';
const GRIDLINE_COLOR = '#e2e8f0';
const AXIS_COLOR = '#94a3b8';

interface CategoryBreakdownChartProps {
  data: { category: string; amount: string }[];
}

export function CategoryBreakdownChart({ data }: CategoryBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-500">
        Nenhuma despesa neste período.
      </div>
    );
  }

  const chartData = [...data]
    .map((item) => ({ category: item.category, amount: Number(item.amount) }))
    .sort((a, b) => b.amount - a.amount);

  const height = Math.max(chartData.length * 40, 120);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 4 }}>
        <CartesianGrid horizontal={false} stroke={GRIDLINE_COLOR} />
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="category"
          width={110}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS_COLOR, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
          formatter={(value) => formatCurrency(Number(value))}
          contentStyle={{ borderRadius: 8, borderColor: GRIDLINE_COLOR, fontSize: 12 }}
        />
        <Bar dataKey="amount" fill={BAR_COLOR} radius={[0, 4, 4, 0]} maxBarSize={24}>
          <LabelList
            dataKey="amount"
            position="right"
            formatter={(value) => (value === undefined ? '' : formatCurrency(Number(value)))}
            style={{ fill: '#475569', fontSize: 12 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
