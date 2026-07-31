import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useSessionTimeout } from '../hooks/useSessionTimeout';
import { SessionTimeoutModal } from './SessionTimeoutModal';

const routeTitles: Record<string, { title: string; subtitle?: string }> = {
  '/': { title: 'Dashboard Overview', subtitle: 'Real-time telemetry and One-Time Secret analytics' },
  '/create': { title: 'Create Secret Link', subtitle: 'Generate encrypted single-use link for client credentials' },
  '/history': { title: 'Secret Audit History', subtitle: 'Historical metadata, retrieval status, and receipt tracking' },
  '/users': { title: 'Internal User Management', subtitle: 'Manage technician accounts, access credentials, and RBAC roles' },
  '/audit': { title: 'Security Audit Logging', subtitle: 'System event logs, technician actions, and IP tracking' },
  '/settings': { title: 'System Configuration', subtitle: 'Onetime Secret API credentials and portal defaults' },
};

export const Layout: React.FC = () => {
  const location = useLocation();
  const currentRoute = routeTitles[location.pathname] || { title: 'Secret Flow Portal' };

  // Session Timeout Hook Integration
  const { isWarningVisible, secondsRemaining, resetTimer, logoutNow, totalTimeoutMins } = useSessionTimeout();

  return (
    <div className="min-h-screen bg-slate-100/70 flex relative overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-[270px] flex flex-col min-w-0 transition-all duration-300">
        <Header 
          title={currentRoute.title} 
          subtitle={currentRoute.subtitle}
          sessionTimeoutMins={totalTimeoutMins}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      {/* Session Timeout Warning Modal */}
      <SessionTimeoutModal
        isOpen={isWarningVisible}
        secondsRemaining={secondsRemaining}
        onExtend={resetTimer}
        onLogout={logoutNow}
      />
    </div>
  );
};
