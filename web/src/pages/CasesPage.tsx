import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCases } from '../hooks/useCases.js';
import { NewCaseModal } from '../components/cases/NewCaseModal.js';
import {
  FolderOpen,
  Search,
  Filter,
  PlusCircle,
  ArrowRight,
  Clock,
  AlertTriangle,
  ArrowRightLeft
} from 'lucide-react';
import type { Case } from '@caselink/shared';

export const CasesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [bureau, setBureau] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [isNewCaseOpen, setIsNewCaseOpen] = useState(false);

  const { data: casesData, isLoading } = useCases({
    search: search || undefined,
    bureau: bureau !== 'ALL' ? bureau : undefined,
    status: status !== 'ALL' ? status : undefined,
    category: category !== 'ALL' ? category : undefined
  });

  const cases: Case[] = casesData?.cases || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Grievance & Complaint Cases</h1>
          <p className="text-body text-slate mt-0.5">
            Cross-bureau complaint monitoring, regulatory proceedings, bureau transfers, and pre-action checks.
          </p>
        </div>
        <button
          onClick={() => setIsNewCaseOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Register New Case</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-paper border border-rule rounded p-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by case number, institution, keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-canvas border border-rule rounded pl-8 pr-3 py-1.5 text-caption text-ink focus:bg-paper focus:border-teal outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-caption">
          <span className="text-slate text-micro">Bureau:</span>
          <select
            value={bureau}
            onChange={(e) => setBureau(e.target.value)}
            className="bg-canvas border border-rule rounded px-2.5 py-1 text-ink focus:border-teal outline-none"
          >
            <option value="ALL">All Bureaus</option>
            <option value="APPROVAL">Approval Bureau</option>
            <option value="GRIEVANCE">Grievance Cell</option>
            <option value="POLICY">Policy & Academic</option>
            <option value="REGIONAL_WEST">Regional (Western)</option>
          </select>

          <span className="text-slate text-micro ml-2">Status:</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-canvas border border-rule rounded px-2.5 py-1 text-ink focus:border-teal outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="UNDER_INVESTIGATION">Under Investigation</option>
            <option value="NOTICE_ISSUED">Notice Issued</option>
            <option value="TRANSFERRED">Transferred</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-paper border border-rule rounded overflow-hidden">
        {isLoading ? (
          <div className="py-12 text-center text-slate text-caption">Loading grievance cases...</div>
        ) : cases.length === 0 ? (
          <div className="py-12 text-center">
            <FolderOpen className="w-8 h-8 text-slate mx-auto mb-2 opacity-50" />
            <div className="text-subhead font-medium text-ink">No cases found matching criteria</div>
            <p className="text-body text-slate max-w-sm mx-auto mt-1">
              Adjust filters or register a new case to initiate cross-bureau monitoring.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-caption">
            <thead>
              <tr className="border-b border-rule bg-canvas/40 text-micro text-slate uppercase tracking-wider">
                <th className="py-2.5 px-4 font-semibold">Case Number & Title</th>
                <th className="py-2.5 px-4 font-semibold">Target Institution</th>
                <th className="py-2.5 px-4 font-semibold">Bureau</th>
                <th className="py-2.5 px-4 font-semibold">Category</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold">Due Date</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {cases.map((c) => (
                <tr key={c.id} className="hover:bg-canvas/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-micro text-teal font-semibold">
                        {c.caseNumber}
                      </span>
                      {c.priority === 'URGENT' && (
                        <span className="px-1.5 py-0.2 rounded bg-brick-bg text-brick-text border border-brick-border text-[11px] font-semibold">
                          Urgent
                        </span>
                      )}
                      {c.hasActiveConflict && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-bg text-amber-text border border-amber-border text-[11px] font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber" />
                          Conflict
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-ink line-clamp-1 mt-0.5">{c.title}</div>
                    <div className="text-micro text-slate">Complainant: {c.complainantType}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-ink">{c.institutionName}</div>
                    <div className="text-micro font-mono text-slate">
                      {c.institutionAicteId ? `AICTE: ${c.institutionAicteId}` : 'ID Unresolved'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-ink">{c.bureau}</span>
                    <div className="text-micro text-slate">{c.assignedOfficerName}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-slate font-medium">{c.category.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-micro font-medium ${
                        c.status === 'NEW'
                          ? 'bg-bluegrey-bg text-bluegrey-text border border-bluegrey-border'
                          : c.status === 'UNDER_INVESTIGATION'
                          ? 'bg-amber-bg text-amber-text border border-amber-border'
                          : c.status === 'NOTICE_ISSUED'
                          ? 'bg-brick-bg text-brick-text border border-brick-border'
                          : c.status === 'TRANSFERRED'
                          ? 'bg-canvas text-slate border border-rule'
                          : 'bg-moss-bg text-moss-text border border-moss-border'
                      }`}
                    >
                      {c.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate">
                    {new Date(c.dueAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      to={`/cases/${c.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-micro font-semibold border border-teal text-teal rounded hover:bg-teal hover:text-paper transition-colors"
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* New Case Registration Modal */}
      <NewCaseModal
        isOpen={isNewCaseOpen}
        onClose={() => setIsNewCaseOpen(false)}
      />
    </div>
  );
};
