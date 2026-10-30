import React from 'react';
import { Outlet } from 'react-router-dom';
import { NavRail } from './NavRail.js';
import { Header } from './Header.js';

export const AppShell: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-canvas text-ink font-sans">
      {/* Fixed Left Navigation Rail */}
      <NavRail />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
