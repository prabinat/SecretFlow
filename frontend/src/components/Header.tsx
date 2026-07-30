import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, AlertTriangle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ChangePasswordModal } from './ChangePasswordModal';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        {/* Top Security Banner if user is using default password */}
        {user?.is_default_password && (
          <div className="bg-amber-500 text-slate-950 px-6 py-2.5 shadow-inner flex items-center justify-between font-medium text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
              <span>
                <strong>Security Warning:</strong> Your account is currently using the default initial password (<code className="bg-amber-600/30 px-1.5 py-0.5 rounded text-slate-950 font-bold">AdminPass123!</code>). Please update your password immediately.
              </span>
            </div>

            <button
              onClick={() => setShowPasswordModal(true)}
              className="px-3 py-1 bg-slate-950 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors shrink-0 ml-4 flex items-center gap-1.5 shadow-sm"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Change Password Now</span>
            </button>
          </div>
        )}

        <div className="h-16 px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-3">
            {/* Real-time Clock */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-slate-600 text-xs font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{currentTime}</span>
            </div>

            {/* Change Password Button */}
            <button
              onClick={() => setShowPasswordModal(true)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 hover:border-amber-300 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
              title="Change Account Password"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden md:inline">Change Password</span>
            </button>

            {/* Security Status Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-full text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Encrypted Portal</span>
            </div>
          </div>
        </div>
      </header>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </>
  );
};
