import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Bot, 
  LayoutDashboard, 
  Users, 
  Building2, 
  TrendingUp, 
  ShoppingBag, 
  UserCheck, 
  Receipt, 
  CheckSquare, 
  BarChart3, 
  ShieldCheck, 
  LogOut,
  Sparkles,
  Database,
  Radio
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ dbConnected = true, systemProvider = 'Live' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'AI Assistant', path: '/assistant', icon: Bot, highlight: true },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Departments', path: '/departments', icon: Building2 },
    { name: 'Sales', path: '/sales', icon: TrendingUp },
    { name: 'Purchase', path: '/purchase', icon: ShoppingBag },
    { name: 'HR', path: '/hr', icon: UserCheck },
    { name: 'Accounts', path: '/accounts', icon: Receipt },
    { name: 'Operations', path: '/operations', icon: CheckSquare },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
    { name: 'User Management', path: '/users', icon: ShieldCheck, superAdminOnly: true }
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col flex-shrink-0 select-none transition-colors duration-200">
      {/* Brand Logo Header */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
            AI Assistant <span className="text-[10px] bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-mono border border-indigo-500/20 dark:border-indigo-500/30 font-semibold">PRO</span>
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Enterprise Intelligence</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Enterprise Modules
        </div>

        {navItems.map((item) => {
          if (item.superAdminOnly && user?.role !== 'Super Admin') return null;

          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                ${item.highlight 
                  ? (isActive 
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30' 
                      : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/30 font-semibold')
                  : (isActive 
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-slate-800/90 dark:text-white shadow-sm border border-indigo-200/70 dark:border-slate-700/60 font-semibold' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-900')}
              `}
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 flex-shrink-0 ${item.highlight ? (isActive ? 'text-white' : 'text-indigo-600 dark:text-indigo-400') : ''}`} />
                  <span className="flex-1 truncate">{item.name}</span>
                  {item.highlight && (
                    <span className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-indigo-500/10 dark:bg-indigo-400/20 text-indigo-600 dark:text-indigo-300'
                    }`}>
                      <Sparkles className="w-2.5 h-2.5" /> AI
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Database Status Widget */}
      <div className="px-3 pb-3">
        <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-[11px]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Database className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Database Status
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate font-medium">
            {dbConnected ? 'Live MS SQL Server' : 'Active Mirror Engine'}
          </p>
          <div className="mt-1 flex items-center gap-1 text-[9px] text-indigo-600 dark:text-indigo-400">
            <Radio className="w-2.5 h-2.5" /> Voice NLU: Ready
          </div>
        </div>
      </div>

      {/* User Profile & Logout Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-100 to-indigo-200 dark:from-slate-700 dark:to-slate-800 border border-indigo-200 dark:border-slate-700 flex items-center justify-center font-bold text-xs text-indigo-700 dark:text-indigo-300">
              {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{user?.name || user?.username}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.role || 'Employee'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
