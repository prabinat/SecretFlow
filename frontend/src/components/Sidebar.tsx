import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  KeyRound,
  History,
  Users,
  FileSpreadsheet,
  Settings as SettingsIcon,
  LogOut,
  Sun,
  Moon,
  Key
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ChangePasswordModal } from './ChangePasswordModal';

export const Sidebar: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('portal_theme') as 'light' | 'dark') || 'light';
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('portal_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Create Secret', path: '/create', icon: KeyRound },
    { label: 'History', path: '/history', icon: History },
    { label: 'Users', path: '/users', icon: Users, adminOnly: true },
    { label: 'Audit Logs', path: '/audit', icon: FileSpreadsheet, adminOnly: true },
    { label: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  const isLight = theme === 'light';

  return (
    <>
      <aside
        className={`w-64 flex flex-col h-screen fixed left-0 top-0 z-30 transition-colors duration-200 ${
          isLight
            ? 'bg-white text-slate-700 border-r border-slate-200 shadow-sm'
            : 'bg-slate-900 text-slate-300 border-r border-slate-800 shadow-xl'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            isLight ? 'border-slate-100 bg-slate-50/60' : 'border-slate-800/80 bg-slate-950/40'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className={`font-bold text-base leading-tight tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Secure Secret
              </h1>
              <p className="text-xs text-amber-600 font-semibold tracking-wider uppercase">MSP Security Portal</p>
            </div>
          </div>

          {/* Light / Dark Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-1.5 rounded-lg border transition-colors ${
              isLight
                ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title={`Switch to ${isLight ? 'Dark Slate' : 'Light Minimal'} Theme`}
          >
            {isLight ? <Moon className="w-4 h-4 text-slate-600" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className={`px-3 py-2 text-[10px] font-bold uppercase tracking-widest ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
            Management
          </div>
          {navItems.map((item) => {
            if (item.adminOnly && !isAdmin) return null;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? isLight
                        ? 'bg-amber-50 text-amber-900 font-bold border-l-4 border-amber-500 shadow-sm'
                        : 'bg-amber-500/10 text-amber-400 font-semibold border-l-4 border-amber-500 shadow-inner'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className={`p-4 border-t ${isLight ? 'border-slate-200 bg-slate-50/80' : 'border-slate-800 bg-slate-950/50'}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                  isLight ? 'bg-white text-amber-700 border-slate-300 shadow-sm' : 'bg-slate-800 text-amber-400 border-slate-700'
                }`}
              >
                {user?.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className={`text-xs font-semibold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{user?.username}</p>
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    user?.role === 'Admin'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : user?.role === 'Technician'
                      ? 'bg-yellow-100 text-yellow-900 border border-yellow-300'
                      : 'bg-slate-200 text-slate-800 border border-slate-300'
                  }`}
                >
                  {user?.role}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowPasswordModal(true)}
                title="Change Password"
                className={`p-1.5 rounded-lg border transition-colors ${
                  isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200 border-slate-200 bg-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800 border-slate-700'
                }`}
              >
                <Key className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleLogout}
                title="Log Out"
                className={`p-1.5 rounded-lg border transition-colors ${
                  isLight
                    ? 'text-slate-600 hover:text-red-600 hover:bg-red-50 border-slate-200 bg-white'
                    : 'text-slate-400 hover:text-red-400 hover:bg-slate-800 border-slate-700'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Password Change Modal */}
      <ChangePasswordModal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
    </>
  );
};
