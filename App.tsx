import React, { useState, useEffect } from 'react';
import { User, Family, Expense, ViewState, Category, Role } from './types';

import { useAuth } from './context/AuthContext';
import * as UserService from './services/userService';
import * as FamilyService from './services/familyService';
import * as ExpenseService from './services/expenseService';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import {
  LayoutDashboard,
  LogOut,
  Plus,
  Sparkles,
  Users,
  Wallet,
  Copy,
  Loader2,
  Check,
  CreditCard
} from 'lucide-react';

const App: React.FC = () => {
  // Auth & State
  const { currentUser: authUser, login, register, logout, resetPassword } = useAuth();
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [family, setFamily] = useState<Family | undefined>(undefined);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [viewState, setViewState] = useState<ViewState>('LOGIN');

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // New Expense State
  const [newAmount, setNewAmount] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState<Category>(Category.FOOD);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [aiPrompt, setAiPrompt] = useState('');

  // 1. Sync User Profile
  useEffect(() => {
    if (authUser) {
      UserService.getUserProfile(authUser.uid).then(profile => {
        if (profile) {
          setUserProfile(profile);
          if (profile.familyId) {
            setViewState('DASHBOARD');
          } else {
            setViewState('JOIN_CREATE_FAMILY');
          }
        }
      });
    } else {
      setUserProfile(null);
      setFamily(undefined);
      setExpenses([]);
      setViewState('LOGIN');
    }
  }, [authUser]);

  // 2. Sync Family & Expenses
  useEffect(() => {
    if (userProfile?.familyId) {
      FamilyService.getFamily(userProfile.familyId).then(fam => {
        if (fam) setFamily(fam);
      });

      const unsubscribe = ExpenseService.subscribeToExpenses(userProfile.familyId, (exps) => {
        setExpenses(exps);
      });

      return () => unsubscribe();
    }
  }, [userProfile?.familyId]);

  // Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const firebaseUser = await register(email, password);
      const newUser: User = {
        id: firebaseUser.uid,
        name,
        email,
        familyId: null,
        role: Role.MEMBER // Default role
      };
      await UserService.createUserProfile(newUser);
      // State update handled by useEffect
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) return alert("Por favor ingresa tu correo primero.");
    try {
      await resetPassword(email);
      alert("¡Correo de restablecimiento enviado!");
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleCreateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    try {
      const fam = await FamilyService.createFamily(familyName, userProfile.id);
      await UserService.updateUserFamily(userProfile.id, fam.id);

      // Update local state immediately for better UX, though useEffect will eventually catch up
      setUserProfile({ ...userProfile, familyId: fam.id, role: Role.ADMIN });
      setFamily(fam);
      setViewState('DASHBOARD');
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleJoinFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    try {
      const fam = await FamilyService.joinFamilyByCode(joinCode);
      if (!fam) throw new Error("Código de grupo inválido");

      await UserService.updateUserFamily(userProfile.id, fam.id);
      setUserProfile({ ...userProfile, familyId: fam.id });
      setFamily(fam);
      setViewState('DASHBOARD');
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !userProfile.familyId) return;

    try {
      await ExpenseService.addExpense({
        amount: parseFloat(newAmount),
        description: newDesc,
        category: newCat,
        date: newDate,
        userId: userProfile.id,
        familyId: userProfile.familyId,
        userName: userProfile.name
      });

      setIsAddModalOpen(false);
      resetForm();
      showNotification("Gasto agregado con éxito");
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este gasto?")) {
      try {
        await ExpenseService.deleteExpense(id);
      } catch (err) {
        alert((err as Error).message);
      }
    }
  };


  const resetForm = () => {
    setNewAmount('');
    setNewDesc('');
    setNewCat(Category.FOOD);
    setNewDate(new Date().toISOString().split('T')[0]);
    setAiPrompt('');
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const copyToClipboard = () => {
    if (family?.joinCode) {
      navigator.clipboard.writeText(family.joinCode);
      showNotification("¡Código copiado!");
    }
  }

  // --- RENDER ---

  if (viewState === 'LOGIN' || viewState === 'REGISTER') {
    const isLogin = viewState === 'LOGIN';
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-slate-100">
          <div className="flex justify-center mb-6">
            <div className="bg-sky-500 p-3 rounded-xl shadow-lg shadow-sky-200">
              <Wallet className="text-white w-8 h-8" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
            {isLogin ? '¡Hola de nuevo!' : 'Crear Cuenta'}
          </h2>
          <p className="text-center text-slate-400 mb-8">
            Maneja las finanzas del grupo fácilmente.
          </p>

          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  className="w-full p-3 bg-sky-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Correo Electrónico</label>
              <input
                type="email"
                className="w-full p-3 bg-sky-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Contraseña</label>
              <input
                type="password"
                className="w-full p-3 bg-sky-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-3 rounded-lg shadow-md transition-all active:scale-[0.98]"
            >
              {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
            </button>
          </form>

          {isLogin && (
            <div className="mt-4 text-center">
              <button onClick={handleForgotPassword} className="text-sm text-slate-400 hover:text-sky-600">
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}

          <div className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
            <button
              onClick={() => setViewState(isLogin ? 'REGISTER' : 'LOGIN')}
              className="text-sky-600 font-semibold hover:underline"
            >
              {isLogin ? 'Registrarse' : 'Iniciar sesión'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (viewState === 'JOIN_CREATE_FAMILY') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Configura tu Grupo</h2>

          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <Users size={20} className="text-sky-500" />
                Crear un Grupo
              </h3>
              <form onSubmit={handleCreateFamily} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nombre del Grupo (ej. Los Perez)"
                  className="flex-1 p-3 bg-sky-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500"
                  value={familyName}
                  onChange={e => setFamilyName(e.target.value)}
                  required
                />
                <button type="submit" className="bg-sky-500 text-white px-4 rounded-lg font-medium hover:bg-sky-600">
                  Crear
                </button>
              </form>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-400">O</span>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <CreditCard size={20} className="text-blue-500" />
                Unirse a uno existente
              </h3>
              <form onSubmit={handleJoinFamily} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ingresa código de 6 dígitos"
                  className="flex-1 p-3 bg-sky-50 border border-slate-200 rounded-lg outline-none focus:border-blue-500 uppercase tracking-widest"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  required
                />
                <button type="submit" className="bg-blue-600 text-white px-4 rounded-lg font-medium hover:bg-blue-700">
                  Unirse
                </button>
              </form>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="w-full mt-8 text-slate-400 hover:text-slate-600 text-sm"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  // DASHBOARD VIEW
  return (
    <div className="min-h-screen bg-sky-50 relative pb-20 md:pb-0">

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-sky-500 p-2 rounded-lg">
                <Wallet className="text-white w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">{family?.name}</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium text-slate-700">{userProfile?.name}</span>
                <span className="text-xs text-slate-400 uppercase tracking-wider">{userProfile?.role}</span>
              </div>
              <button
                onClick={() => logout()}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* Family Code Card (Admin Only) */}
        {userProfile?.role === Role.ADMIN && (
          <div className="bg-gradient-to-r from-sky-400 to-blue-500 rounded-xl p-4 text-white shadow-lg flex items-center justify-between">
            <div>
              <p className="text-sky-100 text-xs font-medium uppercase tracking-wider mb-1">Invite Family Members</p>
              <p className="text-white font-mono text-2xl font-bold tracking-widest">{family?.joinCode}</p>
            </div>
            <button
              onClick={copyToClipboard}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors backdrop-blur-sm"
            >
              <Copy size={20} />
            </button>
          </div>
        )}

        <Dashboard expenses={expenses} />

        <div className="flex items-center justify-between mt-8 mb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <LayoutDashboard className="text-slate-400" size={20} />
            Actividad Reciente
          </h2>
        </div>

        <ExpenseList expenses={expenses} currentUser={userProfile!} onDelete={handleDeleteExpense} />
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-40">
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-sky-500 hover:bg-sky-600 text-white p-4 rounded-full shadow-xl shadow-sky-300 transition-transform active:scale-95 flex items-center gap-2"
        >
          <Plus size={24} />
          <span className="hidden md:inline font-medium pr-2">Agregar Gasto</span>
        </button>
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-sky-50 p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Agregar Nuevo Gasto</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus size={24} className="rotate-45" />
              </button>
            </div>

            <div className="p-6">

              {/* AI Assistant Section */}
              <div className="mb-6 bg-sky-50 p-4 rounded-xl border border-sky-100">
                <label className="block text-xs font-bold text-sky-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <Sparkles size={14} />
                  Autocompletado IA
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder='ej., "Supermercado $12000 hoy"'
                    className="flex-1 bg-white border-transparent focus:border-sky-300 ring-0 text-sm p-2.5 rounded-lg shadow-sm"
                    onKeyDown={(e) => e.key === 'Enter'}
                  />
                </div>
                <p className="text-xs text-sky-400 mt-2">Escribe natural y deja que la IA complete los detalles.</p>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink-0 mx-4 text-slate-300 text-xs uppercase">O Entrada Manual</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Monto</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full pl-8 p-2.5 bg-sky-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-slate-200"
                        value={newAmount}
                        onChange={e => setNewAmount(e.target.value)}
                        required
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Fecha</label>
                    <input
                      type="date"
                      className="w-full p-2.5 bg-sky-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-slate-200"
                      value={newDate}
                      onChange={e => setNewDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">Categoría</label>
                  <select
                    className="w-full p-2.5 bg-sky-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-slate-200"
                    value={newCat}
                    onChange={e => setNewCat(e.target.value as Category)}
                  >
                    {Object.values(Category).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">Descripción</label>
                  <input
                    type="text"
                    className="w-full p-2.5 bg-sky-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-slate-200"
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    required
                    placeholder="¿Qué compraste?"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg shadow-md mt-6 transition-all"
                >
                  Guardar Gasto
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-in fade-in slide-in-from-bottom-4">
          {notification}
        </div>
      )}

    </div>
  );
};

export default App;
