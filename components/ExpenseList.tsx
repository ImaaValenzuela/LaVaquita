import React from 'react';
import { Expense, Role, User } from '../types';
import { Trash2, ShoppingBag, Coffee, Car, Home, Activity, Zap, HelpCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns'; // Would typically import date-fns, but using native Intl for dependency minimization in this prompt context is safer, though I can write a small helper.

// Icons mapping
const getIcon = (category: string) => {
  switch (category) {
    case 'Comida': return <Coffee size={18} />;
    case 'Compras': return <ShoppingBag size={18} />;
    case 'Transporte': return <Car size={18} />;
    case 'Hogar': return <Home size={18} />;
    case 'Salud': return <Activity size={18} />;
    case 'Servicios': return <Zap size={18} />;
    default: return <HelpCircle size={18} />;
  }
};

interface ExpenseListProps {
  expenses: Expense[];
  currentUser: User;
  onDelete: (id: string) => void;
}

const formatDate = (isoString: string) => {
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
  return new Date(isoString).toLocaleDateString('es-AR', options);
};

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, currentUser, onDelete }) => {

  // Group by date
  const grouped = expenses.reduce((groups, expense) => {
    const date = expense.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(expense);
    return groups;
  }, {} as Record<string, Expense[]>);

  // Sort dates descending
  const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-slate-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="text-slate-400" />
        </div>
        <h3 className="text-slate-600 font-medium">Aún no hay gastos</h3>
        <p className="text-slate-400 text-sm">Agrega tu primer gasto para comenzar.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {sortedDates.map(date => (
        <div key={date}>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">
            {formatDate(date)}
          </h4>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            {grouped[date].map((expense, idx) => (
              <div
                key={expense.id}
                className={`p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${idx !== grouped[date].length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${expense.category === 'Comida' ? 'bg-amber-100 text-amber-600' : 'bg-sky-100 text-sky-600'}`}>
                    {getIcon(expense.category)}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{expense.description}</p>
                    <p className="text-xs text-slate-400">
                      {expense.category} • Agregado por <span className="font-semibold text-slate-500">{expense.userName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-bold text-slate-700">
                    -${expense.amount.toFixed(2)}
                  </span>
                  {currentUser.role === Role.ADMIN && (
                    <button
                      onClick={() => onDelete(expense.id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete Expense"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ExpenseList;
