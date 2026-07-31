import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, Timer } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  sessionTimeoutMins?: number;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, sessionTimeoutMins = 15 }) => {
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 shadow-sm transition-all duration-200">
      <div className="h-16 px-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {/* Real-time Clock */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-slate-600 text-xs font-mono border border-slate-200/60 hover-lift">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{currentTime}</span>
          </div>

          {/* Session Safety Indicator */}
          <div 
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-700 border border-slate-200 rounded-full text-xs font-medium hover-lift"
            title={`Session auto-expires after ${sessionTimeoutMins} minutes of inactivity`}
          >
            <Timer className="w-3.5 h-3.5 text-amber-600 animate-spinSlow" />
            <span>Session: <strong className="font-bold text-slate-900">{sessionTimeoutMins}m Timeout</strong></span>
          </div>

          {/* Security Status Badge */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-amber-50 text-amber-950 border border-amber-200/80 rounded-full text-xs font-bold shadow-sm hover-lift">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse-glow"></span>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Encrypted Portal</span>
          </div>
        </div>
      </div>
    </header>
  );
};
