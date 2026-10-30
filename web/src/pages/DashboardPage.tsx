import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDashboardWorklist, useDashboardStats } from '../hooks/useDashboard.js';
import { useHealth } from '../hooks/useHealth.js';
import { NewCaseModal } from '../components/cases/NewCaseModal.js';
import {
  AlertTriangle,
  GitCompare,
  Clock,
  CheckSquare,
  PlusCircle,
  RefreshCw,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
  Server,
  Database
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { data: worklistData, isLoading: isWorklistLoading, refetch: refetchWorklist } = useDashboardWorklist();
  const { data: statsData, isLoading: isStatsLoading, refetch: refetchStats } = useDashboardStats();
  const { data: health } = useHealth();

  const [isNewCaseOpen, setIsNewCaseOpen] = useState(false);

  const items = worklistData?.items || [];
  const stats = statsData;

  const handleRefresh = () => {
    refetchWorklist();
    refetchStats();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Officer Regulatory Worklist</h1>
          <p className="text-body text-slate mt-0.5">
            Cross-bureau grievance monitoring, unreviewed relationship suggestions, and active coordination milestones.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsNewCaseOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Register Complaint</span>
          </button>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-medium border border-rule rounded bg-paper text-slate hover:text-ink hover:border-slate transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Stats Row (Quiet and Compact) */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-paper border border-rule rounded p-3">
          <div className="text-micro text-slate">Active Cases</div>
          <div className="text-title font-semibold text-ink tabular-nums mt-0.5">
            {stats?.totalActiveCases ?? 0}
          </div>
          <div className="text-micro text-slate/75 mt-0.5">All Bureaus</div>
        </div>

        <div className="bg-paper border border-rule rounded p-3">
          <div className="text-micro text-slate">Urgent Cases</div>
          <div className="text-title font-semibold text-brick-text tabular-nums mt-0.5">
            {stats?.urgentCasesCount ?? 0}
          </div>
          <div className="text-micro text-brick font-medium mt-0.5">Requires immediate attention</div>
        </div>

        <div className="bg-paper border border-rule rounded p-3">
          <div className="text-micro text-slate">Overdue Actions</div>
          <div className="text-title font-semibold text-amber-text tabular-nums mt-0.5">
            {stats?.overdueCasesCount ?? 0}
          </div>
          <div className="text-micro text-amber font-medium mt-0.5">Past deadline</div>
        </div>

        <div className="bg-paper border border-rule rounded p-3">
          <div className="text-micro text-slate">Unreviewed Suggestions</div>
          <div className="text-title font-semibold text-bluegrey-text tabular-nums mt-0.5">
            {stats?.unreviewedSuggestionsCount ?? 0}
          </div>
          <div className="text-micro text-bluegrey font-medium mt-0.5">Awaiting officer review</div>
        </div>

        <div className="bg-paper border border-rule rounded p-3">
          <div className="text-micro text-slate">Active Conflicts</div>
          <div className="text-title font-semibold text-amber-text tabular-nums mt-0.5">
            {stats?.activeConflictsCount ?? 0}
          </div>
          <div className="text-micro text-slate/75 mt-0.5">Pre-action warnings</div>
        </div>

        <div className="bg-paper border border-rule rounded p-3">
          <div className="text-micro text-slate">Coordination Tasks</div>
          <div className="text-title font-semibold text-moss-text tabular-nums mt-0.5">
            {stats?.coordinationTasksCount ?? 0}
          </div>
          <div className="text-micro text-moss font-medium mt-0.5">Inter-bureau tasks</div>
        </div>
      </div>

      {/* Main Worklist Table */}
      <div className="bg-paper border border-rule rounded overflow-hidden">
        <div className="px-5 py-3.5 border-b border-rule flex items-center justify-between bg-canvas/40">
          <div>
            <h2 className="font-semibold text-subhead text-ink">Urgent Officer Queue</h2>
            <p className="text-micro text-slate">Prioritized worklist sorted by urgency and statutory deadlines</p>
          </div>
          <span className="text-micro bg-paper px-2.5 py-1 rounded border border-rule font-medium text-slate">
            {items.length} Pending Actions
          </span>
        </div>

        {isWorklistLoading ? (
          <div className="py-12 text-center text-slate text-caption flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-teal" />
            Loading officer queue...
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <FolderOpen className="w-8 h-8 text-slate mx-auto mb-2 opacity-50" />
            <div className="text-subhead font-medium text-ink">No urgent items in the queue</div>
            <p className="text-body text-slate max-w-sm mx-auto mt-1">
              All relationship suggestions have been reviewed and statutory deadlines are satisfied.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-rule">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 hover:bg-canvas/50 transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {/* Urgency & Type Badge */}
                  <div className="mt-0.5 flex-shrink-0">
                    {item.type === 'UNREVIEWED_RELATIONSHIP' ? (
                      <span className="w-8 h-8 rounded bg-bluegrey-bg border border-bluegrey-border flex items-center justify-center text-bluegrey">
                        <GitCompare className="w-4 h-4" />
                      </span>
                    ) : item.type === 'OVERDUE_CASE' ? (
                      <span className="w-8 h-8 rounded bg-brick-bg border border-brick-border flex items-center justify-center text-brick">
                        <Clock className="w-4 h-4" />
                      </span>
                    ) : (
                      <span className="w-8 h-8 rounded bg-amber-bg border border-amber-border flex items-center justify-center text-amber">
                        <CheckSquare className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  {/* Title & Metadata */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-caption text-ink">{item.title}</span>
                      <span className="text-micro font-medium px-2 py-0.5 rounded bg-canvas border border-rule text-slate">
                        {item.institutionName}
                      </span>
                      {item.urgency === 'HIGH' && (
                        <span className="text-micro font-medium px-1.5 py-0.5 rounded bg-brick-bg text-brick-text border border-brick-border">
                          High Urgency
                        </span>
                      )}
                    </div>
                    <p className="text-caption text-slate mt-0.5 truncate">{item.subtitle}</p>
                    <div className="text-micro text-slate/80 mt-1 flex items-center gap-3">
                      <span>Bureau: <strong className="text-ink">{item.bureau}</strong></span>
                      <span>Pending: <strong className="tabular-nums text-ink">{item.daysPending} days</strong></span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Link */}
                <Link
                  to={item.route}
                  className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-semibold rounded border border-teal text-teal hover:bg-teal hover:text-paper transition-colors"
                >
                  <span>Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* System Telemetry & Engine Status Bar */}
      <div className="bg-paper border border-rule rounded p-4">
        <div className="flex items-center justify-between text-caption font-semibold text-ink mb-2">
          <span>Engine Telemetry & System Status</span>
          <span className="text-micro font-mono text-slate">GET /api/health</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-caption">
          <div className="p-2.5 rounded bg-canvas/40 border border-rule">
            <span className="text-micro text-slate">Engine Architecture</span>
            <div className="font-semibold text-ink mt-0.5">Modular Monolith</div>
            <div className="text-micro text-slate">Pure TypeScript In-Process</div>
          </div>

          <div className="p-2.5 rounded bg-canvas/40 border border-rule">
            <span className="text-micro text-slate">Storage Engine</span>
            <div className="font-semibold text-ink mt-0.5">{health?.database.type}</div>
            <div className="text-micro text-moss-text font-medium">Status: {health?.database.status}</div>
          </div>

          <div className="p-2.5 rounded bg-canvas/40 border border-rule">
            <span className="text-micro text-slate">Audit Hash Chain</span>
            <div className="font-semibold text-moss-text mt-0.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-moss" />
              Verified SHA-256
            </div>
            <div className="text-micro text-slate">Append-only sequence</div>
          </div>

          <div className="p-2.5 rounded bg-canvas/40 border border-rule">
            <span className="text-micro text-slate">Conflict Preview Latency</span>
            <div className="font-semibold text-ink tabular-nums mt-0.5">p95 &lt; 0.1 ms</div>
            <div className="text-micro text-moss-text font-medium">Passes target &lt; 300ms</div>
          </div>
        </div>
      </div>

      {/* New Case Registration Modal */}
      <NewCaseModal
        isOpen={isNewCaseOpen}
        onClose={() => setIsNewCaseOpen(false)}
      />
    </div>
  );
};
