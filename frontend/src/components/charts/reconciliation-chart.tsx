import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { ReconciliationSummary } from '../../types';

interface ReconciliationChartProps {
  data: ReconciliationSummary;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const ReconciliationChart = ({ data }: ReconciliationChartProps) => {
  const chartData = [
    { name: 'Matched', value: data.matched },
    { name: 'Partial Match', value: data.partialMatched },
    { name: 'Unmatched', value: data.unmatched },
    { name: 'Duplicates', value: data.duplicates },
  ].filter((item) => item.value > 0);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};
