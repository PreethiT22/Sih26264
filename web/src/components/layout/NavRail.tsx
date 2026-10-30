import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  FolderOpen,
  GitCompare,
  GitFork,
  CheckSquare,
  FileText,
  ShieldCheck,
  BarChart3
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Worklist', to: '/', icon: LayoutDashboard },
  { label: 'Institutions', to: '/institutions', icon: Building2 },
  { label: 'Cases Registry', to: '/cases', icon: FolderOpen },
  { label: 'Relationship Review', to: '/review', icon: GitCompare },
  { label: 'Relationship Map', to: '/map', icon: GitFork },
  { label: 'Coordination Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'Evidence Registry', to: '/evidence', icon: FileText },
  { label: 'Audit Trail', to: '/audit', icon: ShieldCheck },
  { label: 'Reports & Analytics', to: '/reports', icon: BarChart3 }
];

export const NavRail: React.FC = () => {
  return (
    <aside className="w-56 bg-paper border-r border-rule flex flex-col flex-shrink-0 min-h-screen select-none">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center border-b border-rule gap-2.5">
        <div className="w-7 h-7 rounded bg-teal flex items-center justify-center text-paper font-semibold text-caption tracking-tight">
          CL
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-subhead text-ink leading-tight">CaseLink AI</span>
          <span className="text-micro text-slate leading-tight">AICTE Cross-Bureau</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        <div className="px-2 pb-1 text-micro text-slate font-medium uppercase tracking-wider">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-2.5 py-1.5 text-caption rounded transition-colors ${
                  isActive
                    ? 'bg-teal-light text-teal font-semibold'
                    : 'text-slate hover:text-ink hover:bg-canvas'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-rule bg-canvas/40">
        <div className="text-micro text-slate">
          <div className="font-semibold text-ink">SIH PS 26264</div>
          <div className="text-[11px] text-slate/75 mt-0.5">Prototype v1.0 • Localhost</div>
        </div>
      </div>
    </aside>
  );
};
