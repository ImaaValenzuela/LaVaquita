import React, { useMemo } from 'react';
import { Expense, Category } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { DollarSign, TrendingUp } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560', '#775DD0', '#546E7A'];

const Dashboard: React.FC<DashboardProps> = ({ expenses }) => {

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyExpenses = useMemo(() => {
    return expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [expenses, currentMonth, currentYear]);

  const totalMonthly = useMemo(() => {
    return monthlyExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  }, [monthlyExpenses]);

  const dataByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => { // Use all time for the chart or monthly? Let's use Monthly for relevance
      const d = new Date(e.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        map[e.category] = (map[e.category] || 0) + e.amount;
      }
    });
    return Object.keys(map).map(k => ({ name: k, value: map[k] }));
  }, [expenses, currentMonth, currentYear]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* Summary Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-center">
        <h3 className="text-slate-500 font-medium text-sm uppercase tracking-wide mb-2">Total este Mes</h3>
        <div className="flex items-center gap-2">
          <div className="bg-sky-100 p-3 rounded-full text-sky-600">
            <DollarSign size={32} />
          </div>
          <span className="text-4xl font-bold text-slate-800">
            {totalMonthly.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="mt-4 text-sm text-slate-400 flex items-center gap-1">
          <TrendingUp size={16} />
          <span>{monthlyExpenses.length} transacción{monthlyExpenses.length !== 1 ? 'es' : ''} registrada{monthlyExpenses.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Chart Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 min-h-[300px]">
        <h3 className="text-slate-500 font-medium text-sm uppercase tracking-wide mb-4">Gastos por Categoría</h3>
        {dataByCategory.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={dataByCategory}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {dataByCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 italic">
            Sin gastos este mes
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
