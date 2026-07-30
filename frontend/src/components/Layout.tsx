import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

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
  const currentRoute = routeTitles[location.pathname] || { title: 'Secure Secret Portal' };

  return (
    <div className="min-h-screen bg-slate-100/70 flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-w-0">
        <Header title={currentRoute.title} subtitle={currentRoute.subtitle} />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
