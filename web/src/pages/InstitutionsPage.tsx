import React, { useState } from 'react';
import { useInstitutions, useInstitutionTimeline } from '../hooks/useInstitutions.js';
import { NewCaseModal } from '../components/cases/NewCaseModal.js';
import {
  Building2,
  Search,
  Filter,
  X,
  PlusCircle,
  FileText,
  AlertTriangle,
  Clock,
  ArrowRight
} from 'lucide-react';
import type { Institution } from '@caselink/shared';

export const InstitutionsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [selectedInstId, setSelectedInstId] = useState<string | null>(null);
  const [isNewCaseOpen, setIsNewCaseOpen] = useState(false);

  const { data: instData, isLoading } = useInstitutions({
    search: search || undefined,
    region: region !== 'ALL' ? region : undefined,
    status: status !== 'ALL' ? status : undefined
  });

  const { data: timelineData, isLoading: isTimelineLoading } = useInstitutionTimeline(selectedInstId || undefined);

  const institutions: Institution[] = instData?.institutions || [];
  const selectedInstitution = institutions.find((i) => i.id === selectedInstId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Institution 360° Directory</h1>
          <p className="text-body text-slate mt-0.5">
            Consolidated institution profiles, official AICTE identifiers, accreditation status, and cross-bureau history.
          </p>
        </div>
        <button
          onClick={() => setIsNewCaseOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Register Complaint</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-paper border border-rule rounded p-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Institution name, city, AICTE ID, or alias..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-canvas border border-rule rounded pl-8 pr-3 py-1.5 text-caption text-ink focus:bg-paper focus:border-teal outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-caption">
          <span className="text-slate text-micro">Region:</span>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="bg-canvas border border-rule rounded px-2.5 py-1 text-ink focus:border-teal outline-none"
          >
            <option value="ALL">All Regions</option>
            <option value="Western">Western (Mumbai/Pune)</option>
            <option value="Northern">Northern (Delhi/Kanpur)</option>
            <option value="South-Western">South-Western (Bengaluru)</option>
            <option value="South-Central">South-Central (Hyderabad)</option>
            <option value="Southern">Southern (Chennai)</option>
          </select>

          <span className="text-slate text-micro ml-2">Status:</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-canvas border border-rule rounded px-2.5 py-1 text-ink focus:border-teal outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Under Scrutiny">Under Scrutiny</option>
            <option value="Show Cause">Show Cause</option>
            <option value="Notice Issued">Notice Issued</option>
          </select>
        </div>
      </div>

      {/* Institutions Table */}
      <div className="bg-paper border border-rule rounded overflow-hidden">
        {isLoading ? (
          <div className="py-12 text-center text-slate text-caption">Loading institutions directory...</div>
        ) : institutions.length === 0 ? (
          <div className="py-12 text-center">
            <Building2 className="w-8 h-8 text-slate mx-auto mb-2 opacity-50" />
            <div className="text-subhead font-medium text-ink">No institutions match the current filters</div>
            <p className="text-body text-slate max-w-sm mx-auto mt-1">
              Try adjusting your search criteria or clearing filters.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-caption">
            <thead>
              <tr className="border-b border-rule bg-canvas/40 text-micro text-slate uppercase tracking-wider">
                <th className="py-2.5 px-4 font-semibold">Institution Name & AICTE ID</th>
                <th className="py-2.5 px-4 font-semibold">Region & City</th>
                <th className="py-2.5 px-4 font-semibold">Type</th>
                <th className="py-2.5 px-4 font-semibold">Regulatory Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Intake</th>
                <th className="py-2.5 px-4 font-semibold text-center">Active Cases</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {institutions.map((inst) => (
                <tr
                  key={inst.id}
                  onClick={() => setSelectedInstId(inst.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedInstId === inst.id ? 'bg-teal-light/40' : 'hover:bg-canvas/50'
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-ink">{inst.name}</div>
                    <div className="text-micro font-mono text-slate mt-0.5">
                      {inst.aicteId ? `AICTE ID: ${inst.aicteId}` : 'ID Unresolved'}
                      {inst.aliases?.length > 0 && ` • Aka: ${inst.aliases.join(', ')}`}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-ink">{inst.city}, {inst.state}</div>
                    <div className="text-micro text-slate">{inst.region} Region</div>
                  </td>
                  <td className="py-3 px-4 text-slate">{inst.type}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-micro font-medium ${
                        inst.status === 'Approved'
                          ? 'bg-moss-bg text-moss-text border border-moss-border'
                          : inst.status === 'Show Cause'
                          ? 'bg-brick-bg text-brick-text border border-brick-border'
                          : 'bg-amber-bg text-amber-text border border-amber-border'
                      }`}
                    >
                      {inst.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-ink">
                    {inst.approvedIntake}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded font-mono text-micro font-semibold tabular-nums ${
                        inst.activeCaseCount > 1
                          ? 'bg-brick-bg text-brick-text border border-brick-border'
                          : inst.activeCaseCount === 1
                          ? 'bg-amber-bg text-amber-text border border-amber-border'
                          : 'bg-canvas text-slate border border-rule'
                      }`}
                    >
                      {inst.activeCaseCount}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedInstId(inst.id);
                      }}
                      className="px-2.5 py-1 text-micro font-semibold border border-teal text-teal rounded hover:bg-teal hover:text-paper transition-colors"
                    >
                      View 360°
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Side Inspection Drawer: Institution 360° Profile */}
      {selectedInstitution && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-paper border-l border-rule shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="p-5 border-b border-rule bg-canvas/40 flex items-start justify-between">
            <div>
              <div className="text-micro font-mono text-teal font-medium">
                {selectedInstitution.aicteId ? `AICTE ID: ${selectedInstitution.aicteId}` : 'ID UNRESOLVED'}
              </div>
              <h2 className="text-subhead font-semibold text-ink font-serif mt-1">
                {selectedInstitution.name}
              </h2>
              <p className="text-micro text-slate mt-0.5">
                {selectedInstitution.address}, {selectedInstitution.city}, {selectedInstitution.state} - {selectedInstitution.pincode}
              </p>
            </div>
            <button
              onClick={() => setSelectedInstId(null)}
              className="text-slate hover:text-ink p-1 rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 border-b border-rule bg-paper divide-x divide-rule text-caption p-3">
            <div className="px-2">
              <span className="text-micro text-slate">Status</span>
              <div className="font-semibold text-ink">{selectedInstitution.status}</div>
            </div>
            <div className="px-2">
              <span className="text-micro text-slate">Active Cases</span>
              <div className="font-semibold text-brick-text tabular-nums">
                {selectedInstitution.activeCaseCount} Active
              </div>
            </div>
            <div className="px-2">
              <span className="text-micro text-slate">Approved Intake</span>
              <div className="font-semibold text-ink tabular-nums">
                {selectedInstitution.approvedIntake} Students
              </div>
            </div>
          </div>

          {/* Consolidated Multi-Bureau Timeline */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-caption text-ink">
                Consolidated Cross-Bureau Regulatory Timeline
              </h3>
              <span className="text-micro text-slate">All Bureaus & Cells</span>
            </div>

            {isTimelineLoading ? (
              <div className="py-8 text-center text-slate text-caption">Loading timeline events...</div>
            ) : timelineData?.timeline.length === 0 ? (
              <div className="py-8 text-center text-slate text-caption">
                No past regulatory complaints or actions on record for this institution.
              </div>
            ) : (
              <div className="relative border-l-2 border-rule ml-3 pl-4 space-y-4">
                {timelineData?.timeline.map((event: any) => (
                  <div key={event.id} className="relative">
                    {/* Timeline bullet */}
                    <div
                      className={`absolute -left-[23px] top-1.5 w-3 h-3 rounded-full border-2 border-paper ${
                        event.eventType === 'CASE_RECEIVED'
                          ? 'bg-bluegrey'
                          : event.severityMark === 'HIGH'
                          ? 'bg-brick'
                          : 'bg-teal'
                      }`}
                    />

                    <div className="border border-rule rounded p-3 bg-canvas/30 text-caption">
                      <div className="flex items-center justify-between text-micro text-slate">
                        <span className="font-semibold text-ink">{event.bureau}</span>
                        <span className="font-mono tabular-nums">
                          {new Date(event.date).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="font-semibold text-ink mt-1 flex items-center gap-1.5">
                        <span className="font-mono text-micro text-teal">[{event.caseNumber}]</span>
                        <span>{event.title}</span>
                      </div>

                      <p className="text-micro text-slate mt-1 line-clamp-2">{event.description}</p>

                      <div className="mt-2 pt-2 border-t border-rule/60 text-micro text-slate flex items-center justify-between">
                        <span>Officer: <strong className="text-ink">{event.officer}</strong></span>
                        <span className="font-medium text-slate">{event.category.replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-4 border-t border-rule bg-canvas/40 flex items-center justify-between">
            <button
              onClick={() => setSelectedInstId(null)}
              className="px-3 py-1.5 text-caption font-medium border border-rule rounded bg-paper text-slate hover:text-ink"
            >
              Close
            </button>
            <button
              onClick={() => setIsNewCaseOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Register Complaint on this Institution</span>
            </button>
          </div>
        </div>
      )}

      {/* New Case Registration Modal */}
      <NewCaseModal
        isOpen={isNewCaseOpen}
        onClose={() => setIsNewCaseOpen(false)}
        defaultInstitutionId={selectedInstId || undefined}
      />
    </div>
  );
};
