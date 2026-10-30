import React from 'react';
import { Search, Activity, UserCircle } from 'lucide-react';
import { useHealth } from '../../hooks/useHealth.js';
import { useAuth, DEMO_CREDENTIALS } from '../../context/AuthContext.js';

export const Header: React.FC = () => {
  const { data: health, isLoading, isError } = useHealth();
  const { user, switchUser } = useAuth();

  return (
    <header className="h-14 bg-paper border-b border-rule px-6 flex items-center justify-between gap-4 sticky top-0 z-10 select-none">
      {/* Search Input */}
      <div className="flex items-center gap-2 max-w-md w-full">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Institution, AICTE ID, or Case Number..."
            className="w-full bg-canvas border border-rule rounded pl-8 pr-3 py-1 text-caption text-ink placeholder:text-slate focus:bg-paper focus:border-teal transition-colors outline-none"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Quick Demo Switcher */}
        <div className="flex items-center gap-1.5 text-caption">
          <span className="text-slate text-micro">Active Officer:</span>
          <select
            value={user?.email || ''}
            onChange={(e) => switchUser(e.target.value)}
            className="bg-canvas border border-rule rounded px-2 py-1 text-caption text-ink font-medium focus:border-teal outline-none cursor-pointer"
          >
            {DEMO_CREDENTIALS.map((c) => (
              <option key={c.email} value={c.email}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="h-4 w-px bg-rule" />

        {/* Live API Health Status */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded text-micro font-medium transition-colors"
          data-testid="api-health-badge"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-1.5 text-slate bg-canvas px-2 py-0.5 rounded border border-rule">
              <span className="w-1.5 h-1.5 rounded-full bg-slate animate-pulse" />
              API Connecting...
            </span>
          ) : isError || !health || health.status !== 'ok' ? (
            <span className="inline-flex items-center gap-1.5 text-brick-text bg-brick-bg px-2 py-0.5 rounded border border-brick-border">
              <span className="w-1.5 h-1.5 rounded-full bg-brick" />
              API Disconnected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-moss-text bg-moss-bg px-2 py-0.5 rounded border border-moss-border">
              <Activity className="w-3 h-3 text-moss" />
              API Connected <span className="tabular-nums text-moss-text/75">({health.uptime}s)</span>
            </span>
          )}
        </div>

        <div className="h-4 w-px bg-rule" />

        {/* Officer Identity Display */}
        <div className="flex items-center gap-2 text-caption">
          <UserCircle className="w-5 h-5 text-teal" />
          <div className="flex flex-col text-left">
            <span className="font-semibold text-ink leading-none">{user?.name || 'Officer'}</span>
            <span className="text-micro text-slate leading-none mt-0.5">{user?.bureau}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
