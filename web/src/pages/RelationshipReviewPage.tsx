import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useRelationships, useRelationshipDetail, useReviewRelationship } from '../hooks/useRelationships.js';
import {
  GitCompare,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const RelationshipReviewPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('id');

  const { data: relsData, isLoading: isListLoading } = useRelationships();
  const { data: activeRel, isLoading: isDetailLoading } = useRelationshipDetail(selectedId || undefined);
  const reviewMutation = useReviewRelationship(selectedId || '');

  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const relationships = relsData?.relationships || [];

  // Automatically select the first relationship if none selected
  React.useEffect(() => {
    if (!selectedId && relationships.length > 0) {
      setSearchParams({ id: relationships[0].id });
    }
  }, [selectedId, relationships, setSearchParams]);

  const handleVerdict = async (verdict: 'CONFIRMED' | 'REJECTED' | 'DEFERRED') => {
    if (!selectedId) return;
    try {
      await reviewMutation.mutateAsync({
        verdict,
        notes: notes.trim() || undefined
      });
      setSuccessMsg(`Relationship suggestion marked as ${verdict} and recorded into audit trail.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(`Error saving verdict: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Explainable Relationship Review</h1>
          <p className="text-body text-slate mt-0.5">
            Evaluate algorithmically suggested case relationships with transparent supporting and opposing feature evidence.
          </p>
        </div>
      </div>

      {/* Main Split Layout: Relationship Selector vs Side-by-Side Reviewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (3 cols): Suggestion Queue List */}
        <div className="lg:col-span-3 bg-paper border border-rule rounded p-3 space-y-2">
          <div className="text-micro font-semibold uppercase text-slate px-2 py-1">
            Suggestions Queue ({relationships.length})
          </div>

          {isListLoading ? (
            <div className="py-6 text-center text-slate text-micro">Loading suggestions...</div>
          ) : relationships.length === 0 ? (
            <div className="py-6 text-center text-slate text-micro">No unreviewed suggestions</div>
          ) : (
            <div className="space-y-1">
              {relationships.map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => setSearchParams({ id: rel.id })}
                  className={`w-full text-left p-2.5 rounded text-caption transition-colors border ${
                    selectedId === rel.id
                      ? 'bg-teal-light border-teal font-semibold text-teal'
                      : 'border-transparent hover:bg-canvas text-ink'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-caption">{Math.round(rel.overallScore * 100)}% Match</span>
                    <span
                      className={`text-[11px] px-1.5 py-0.2 rounded font-medium ${
                        rel.status === 'CONFIRMED'
                          ? 'bg-moss-bg text-moss-text border border-moss-border'
                          : rel.status === 'REJECTED'
                          ? 'bg-canvas text-slate border border-rule'
                          : 'bg-bluegrey-bg text-bluegrey-text border border-bluegrey-border'
                      }`}
                    >
                      {rel.status}
                    </span>
                  </div>
                  <div className="text-micro text-slate mt-1 truncate">{rel.institutionName}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (9 cols): The Side-by-Side Reviewer */}
        <div className="lg:col-span-9 space-y-6">
          {isDetailLoading || !activeRel ? (
            <div className="bg-paper border border-rule rounded p-12 text-center text-slate text-caption">
              Select a relationship suggestion from the queue to inspect supporting and opposing evidence.
            </div>
          ) : (
            <div className="bg-paper border border-rule rounded overflow-hidden">
              {/* Institution & Score Banner */}
              <div className="p-5 border-b border-rule bg-canvas/40 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="text-micro text-slate">Target Institution</div>
                  <h2 className="text-subhead font-semibold text-ink font-serif mt-0.5">
                    {activeRel.institutionName}
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-micro text-slate block">Match Confidence</span>
                    <span className="text-title font-semibold text-teal tabular-nums">
                      {Math.round(activeRel.overallScore * 100)}% Match
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded text-caption font-semibold ${
                      activeRel.status === 'CONFIRMED'
                        ? 'bg-moss-bg text-moss-text border border-moss-border'
                        : activeRel.status === 'REJECTED'
                        ? 'bg-canvas text-slate border border-rule'
                        : 'bg-bluegrey-bg text-bluegrey-text border border-bluegrey-border'
                    }`}
                  >
                    Status: {activeRel.status}
                  </span>
                </div>
              </div>

              {successMsg && (
                <div className="p-3 bg-moss-bg border-b border-moss-border text-moss-text text-caption font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-moss" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Side-by-Side 3-Column Inspection Grid */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Case A: Incoming Complaint (4 cols) */}
                <div className="md:col-span-4 border border-rule rounded p-4 bg-canvas/20 space-y-3 text-caption">
                  <div className="flex items-center justify-between border-b border-rule pb-2">
                    <span className="font-semibold text-teal">CASE A: Primary Case</span>
                    <span className="font-mono text-micro text-slate">
                      {activeRel.sourceCase?.caseNumber || 'CASE-A'}
                    </span>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Responsible Bureau:</span>
                    <div className="font-semibold text-ink">{activeRel.sourceCase?.bureau}</div>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Category:</span>
                    <div className="font-medium text-ink">
                      {activeRel.sourceCase?.category.replace(/_/g, ' ')}
                    </div>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Title:</span>
                    <div className="font-semibold text-ink mt-0.5">{activeRel.sourceCase?.title}</div>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Complaint Narrative:</span>
                    <p className="text-micro text-slate mt-1 bg-paper p-2.5 rounded border border-rule">
                      {activeRel.sourceCase?.description}
                    </p>
                  </div>

                  <div className="text-micro text-slate pt-2 border-t border-rule">
                    <span>Origin: <strong className="text-ink">{activeRel.sourceCase?.complainantType}</strong></span>
                  </div>
                </div>

                {/* Center Column: Explainable Feature Evidence (4 cols) */}
                <div className="md:col-span-4 border border-rule rounded p-4 bg-paper space-y-4 text-caption">
                  <div className="border-b border-rule pb-2">
                    <span className="font-semibold text-ink">Evidence Breakdown</span>
                    <p className="text-micro text-slate">Algorithmic feature contributions</p>
                  </div>

                  {/* Supporting Evidence [+] */}
                  <div className="space-y-2">
                    <div className="text-micro font-semibold text-moss uppercase flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Supporting Evidence (+)</span>
                    </div>

                    <div className="space-y-1.5">
                      {activeRel.supportingEvidence.map((ev, i) => (
                        <div key={i} className="p-2 rounded bg-moss-bg border border-moss-border text-micro text-moss-text space-y-0.5">
                          <div className="font-semibold">{ev.label}</div>
                          <div className="opacity-90">{ev.evidenceText}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Opposing Evidence [-] */}
                  <div className="space-y-2 pt-2 border-t border-rule">
                    <div className="text-micro font-semibold text-slate uppercase flex items-center gap-1">
                      <Minus className="w-3.5 h-3.5" />
                      <span>Opposing Signals (-)</span>
                    </div>

                    {activeRel.opposingEvidence.length === 0 ? (
                      <div className="text-micro text-slate italic p-1">No strong divergent signals identified.</div>
                    ) : (
                      <div className="space-y-1.5">
                        {activeRel.opposingEvidence.map((ev, i) => (
                          <div key={i} className="p-2 rounded bg-canvas border border-rule text-micro text-slate space-y-0.5">
                            <div className="font-semibold text-ink">{ev.label}</div>
                            <div>{ev.evidenceText}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Case B: Candidate Active Case (4 cols) */}
                <div className="md:col-span-4 border border-rule rounded p-4 bg-canvas/20 space-y-3 text-caption">
                  <div className="flex items-center justify-between border-b border-rule pb-2">
                    <span className="font-semibold text-teal">CASE B: Matched Case</span>
                    <span className="font-mono text-micro text-slate">
                      {activeRel.targetCase?.caseNumber || 'CASE-B'}
                    </span>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Responsible Bureau:</span>
                    <div className="font-semibold text-ink">{activeRel.targetCase?.bureau}</div>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Category:</span>
                    <div className="font-medium text-ink">
                      {activeRel.targetCase?.category.replace(/_/g, ' ')}
                    </div>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Title:</span>
                    <div className="font-semibold text-ink mt-0.5">{activeRel.targetCase?.title}</div>
                  </div>

                  <div>
                    <span className="text-micro text-slate">Complaint Narrative:</span>
                    <p className="text-micro text-slate mt-1 bg-paper p-2.5 rounded border border-rule">
                      {activeRel.targetCase?.description}
                    </p>
                  </div>

                  <div className="text-micro text-slate pt-2 border-t border-rule">
                    <span>Origin: <strong className="text-ink">{activeRel.targetCase?.complainantType}</strong></span>
                  </div>
                </div>
              </div>

              {/* Officer Verdict Bar */}
              <div className="p-5 bg-canvas/40 border-t border-rule space-y-3">
                <div>
                  <label className="text-caption font-semibold text-ink block mb-1">
                    Officer Decision Justification / Internal Note:
                  </label>
                  <input
                    type="text"
                    placeholder="Provide brief review justification before recording verdict into the tamper-evident audit log..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-caption bg-paper border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  />
                </div>

                <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
                  <div className="text-micro text-slate">
                    Officer decisions are recorded into the cryptographic SHA-256 hash chain.
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Confirm Button */}
                    <button
                      onClick={() => handleVerdict('CONFIRMED')}
                      disabled={reviewMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-caption font-semibold rounded bg-moss text-paper hover:bg-moss/90 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Relationship</span>
                    </button>

                    {/* Reject Button */}
                    <button
                      onClick={() => handleVerdict('REJECTED')}
                      disabled={reviewMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-caption font-semibold rounded bg-paper border border-rule text-slate hover:text-ink hover:border-slate transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject / Independent</span>
                    </button>

                    {/* Defer Button */}
                    <button
                      onClick={() => handleVerdict('DEFERRED')}
                      disabled={reviewMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-caption font-semibold rounded border border-teal text-teal hover:bg-teal-light transition-colors disabled:opacity-50"
                    >
                      <Clock className="w-4 h-4" />
                      <span>Defer Review</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
