import React from 'react';
import { Clock, ShieldAlert, LogOut, RefreshCw } from 'lucide-react';

interface SessionTimeoutModalProps {
  isOpen: boolean;
  secondsRemaining: number;
  onExtend: () => void;
  onLogout: () => void;
}

export const SessionTimeoutModal: React.FC<SessionTimeoutModalProps> = ({
  isOpen,
  secondsRemaining,
  onExtend,
  onLogout
}) => {
  if (!isOpen) return null;

  const progressPercentage = Math.max(0, Math.min(100, (secondsRemaining / 60) * 100));
  const isCritical = secondsRemaining <= 15;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 pb-12 overflow-y-auto bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-white border border-amber-200 rounded-3xl shadow-2xl overflow-hidden animate-scale-in mt-2 sm:mt-6 mb-6">
        {/* Animated Warning Banner Header */}
        <div className={`p-6 text-center ${isCritical ? 'bg-red-500 text-white' : 'bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white'} transition-colors duration-300 relative overflow-hidden`}>
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className={`w-14 h-14 rounded-2xl ${isCritical ? 'bg-red-600' : 'bg-amber-400/30'} backdrop-blur-sm border border-white/20 flex items-center justify-center mb-3 animate-pulse-glow shadow-lg`}>
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>

            <h3 className="text-xl font-black tracking-tight">Session Expiring Soon</h3>
            <p className="text-xs text-white/90 font-medium mt-1">
              You have been inactive for a while
            </p>
          </div>
        </div>

        {/* Modal Body with Countdown Display */}
        <div className="p-6 space-y-6 text-center">
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center w-28 h-28 my-2">
              {/* Circular SVG Countdown Ring */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={`${isCritical ? 'text-red-500' : 'text-amber-500'} transition-all duration-1000 ease-linear`}
                  strokeDasharray={`${progressPercentage}, 100`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className={`text-3xl font-black font-mono tracking-tight ${isCritical ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
                  {secondsRemaining}s
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Remaining
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 font-medium max-w-xs mt-2 leading-relaxed">
              For security, your active credentials will be automatically logged out unless you extend your session.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={onLogout}
              className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out Now</span>
            </button>

            <button
              onClick={onExtend}
              className={`py-3 px-4 ${isCritical ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'} text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all hover-lift flex items-center justify-center gap-1.5`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Stay Logged In</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
