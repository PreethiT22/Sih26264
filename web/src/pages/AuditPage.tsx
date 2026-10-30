import React, { useState } from 'react';
import { useAuditEvents, useVerifyAudit, useTamperTest } from '../hooks/useAudit.js';
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  AlertOctagon,
  FileCode,
  CheckCircle2,
  Lock
} from 'lucide-react';
import type { AuditEvent } from '@caselink/shared';

export const AuditPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const { data: auditData, isLoading, refetch } = useAuditEvents(page);
  const verifyMutation = useVerifyAudit();
  const tamperMutation = useTamperTest();

  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [tamperMessage, setTamperMessage] = useState<string | null>(null);

  const events: AuditEvent[] = auditData?.events || [];

  const handleVerify = async () => {
    try {
      const res = await verifyMutation.mutateAsync();
      setVerifyResult(res);
      setTamperMessage(null);
    } catch (err: any) {
      alert(`Verification failed: ${err.message}`);
    }
  };

  const handleTamperTest = async () => {
    if (confirm('This will deliberately modify an audit event in the database to prove the cryptographic hash-chain detects unauthorized tampering. Proceed?')) {
      try {
        const res = await tamperMutation.mutateAsync();
        setTamperMessage(res.message);
        setVerifyResult(res.verificationResult);
        refetch();
      } catch (err: any) {
        alert(`Tamper test failed: ${err.message}`);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Cryptographic Audit Trail</h1>
          <p className="text-body text-slate mt-0.5">
            Tamper-evident append-only SHA-256 hash chained event verification for defensible governance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleVerify}
            disabled={verifyMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{verifyMutation.isPending ? 'Verifying...' : 'Verify Hash Chain'}</span>
          </button>

          <button
            onClick={handleTamperTest}
            disabled={tamperMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-semibold rounded border border-brick text-brick-text hover:bg-brick-bg transition-colors disabled:opacity-50"
          >
            <AlertOctagon className="w-4 h-4 text-brick" />
            <span>Test Tamper Detection</span>
          </button>
        </div>
      </div>

      {/* Verification Results Banner */}
      {verifyResult && (
        <div
          className={`p-4 rounded border flex items-start gap-3 ${
            verifyResult.valid
              ? 'bg-moss-bg border-moss-border text-moss-text'
              : 'bg-brick-bg border-brick-border text-brick-text'
          }`}
        >
          {verifyResult.valid ? (
            <ShieldCheck className="w-5 h-5 text-moss flex-shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-brick flex-shrink-0 mt-0.5" />
          )}
          <div className="text-caption">
            <div className="font-semibold text-subhead">
              {verifyResult.valid
                ? `Cryptographic Hash Chain Verified Intact (${verifyResult.totalEvents} events validated from genesis)`
                : `Audit Chain Integrity Broken! First altered link detected at sequence #${verifyResult.firstBrokenLink?.sequenceNumber}`}
            </div>
            <div className="text-micro mt-1 opacity-90">
              {verifyResult.valid
                ? `Head Hash: ${verifyResult.headHash} • Verified at ${new Date(verifyResult.verifiedAt).toLocaleTimeString()}`
                : `Expected SHA-256 hash did not match actual stored hash. Event ID: ${verifyResult.firstBrokenLink?.eventId}`}
            </div>
            {tamperMessage && (
              <div className="mt-2 text-micro font-mono bg-paper/60 p-2 rounded border border-rule">
                {tamperMessage}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Audit Events Table */}
      <div className="bg-paper border border-rule rounded overflow-hidden">
        <div className="px-5 py-3.5 border-b border-rule bg-canvas/40 flex items-center justify-between">
          <div className="font-semibold text-subhead text-ink">Sequential Event Log</div>
          <span className="text-micro bg-paper px-2 py-0.5 rounded border border-rule text-slate">
            {events.length} Events on Record
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-slate text-caption">Loading audit log...</div>
        ) : events.length === 0 ? (
          <div className="py-12 text-center text-slate text-caption">No audit events recorded yet.</div>
        ) : (
          <table className="w-full text-left border-collapse text-caption">
            <thead>
              <tr className="border-b border-rule bg-canvas/40 text-micro text-slate uppercase tracking-wider">
                <th className="py-2.5 px-4 font-semibold text-center">Seq #</th>
                <th className="py-2.5 px-4 font-semibold">Event Type</th>
                <th className="py-2.5 px-4 font-semibold">Actor & Bureau</th>
                <th className="py-2.5 px-4 font-semibold">Action Summary</th>
                <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                <th className="py-2.5 px-4 font-semibold">Current SHA-256 Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-canvas/40 transition-colors">
                  <td className="py-3 px-4 text-center font-mono font-bold text-teal tabular-nums">
                    #{ev.sequenceNumber}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${
                        ev.eventType.includes('CONFIRMED')
                          ? 'bg-moss-bg text-moss-text border border-moss-border'
                          : ev.eventType.includes('OVERRIDDEN')
                          ? 'bg-amber-bg text-amber-text border border-amber-border'
                          : ev.eventType.includes('TRANSFERRED')
                          ? 'bg-canvas text-slate border border-rule'
                          : 'bg-teal-light text-teal border border-teal/20'
                      }`}
                    >
                      {ev.eventType}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-ink">{ev.actorName}</div>
                    <div className="text-micro text-slate">{ev.actorBureau} ({ev.actorRole})</div>
                  </td>
                  <td className="py-3 px-4 text-ink max-w-md">
                    {ev.actionSummary}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-micro text-slate">
                    {new Date(ev.at).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate" title={ev.hash}>
                    <span className="bg-canvas px-1.5 py-0.5 rounded border border-rule">
                      {ev.hash.substring(0, 12)}...
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
