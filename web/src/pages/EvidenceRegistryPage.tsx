import React, { useState } from 'react';
import { useEvidence } from '../hooks/useEvidence.js';
import {
  FileText,
  Search,
  CheckCircle2,
  Lock,
  Building2,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import type { EvidenceRecord } from '@caselink/shared';

export const EvidenceRegistryPage: React.FC = () => {
  const [documentType, setDocumentType] = useState('ALL');
  const [bureau, setBureau] = useState('ALL');

  const { data: evidenceData, isLoading } = useEvidence({
    documentType: documentType !== 'ALL' ? documentType : undefined,
    bureau: bureau !== 'ALL' ? bureau : undefined
  });

  const records: EvidenceRecord[] = evidenceData?.records || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Evidence Reuse Registry</h1>
          <p className="text-body text-slate mt-0.5">
            Metadata registry of verified documents on record across Bureaus to prevent duplicate demands on institutions.
          </p>
        </div>
        <div className="text-micro text-slate px-3 py-1.5 bg-paper border border-rule rounded">
          Non-disclosure principle: Metadata indexed; documents accessible subject to verified scope.
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-paper border border-rule rounded p-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-caption">
          <span className="text-slate text-micro">Document Type:</span>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="bg-canvas border border-rule rounded px-2.5 py-1 text-ink focus:border-teal outline-none font-mono text-micro"
          >
            <option value="ALL">All Document Types</option>
            <option value="FACULTY_ATTENDANCE_REGISTER">FACULTY_ATTENDANCE_REGISTER</option>
            <option value="FIRE_SAFETY_NOC">FIRE_SAFETY_NOC</option>
            <option value="FEE_RECEIPT_SLIP">FEE_RECEIPT_SLIP</option>
            <option value="AFFILIATION_CERTIFICATE">AFFILIATION_CERTIFICATE</option>
            <option value="LAND_DEED">LAND_DEED</option>
          </select>

          <span className="text-slate text-micro ml-2">Originating Bureau:</span>
          <select
            value={bureau}
            onChange={(e) => setBureau(e.target.value)}
            className="bg-canvas border border-rule rounded px-2.5 py-1 text-ink focus:border-teal outline-none"
          >
            <option value="ALL">All Bureaus</option>
            <option value="APPROVAL">Approval Bureau</option>
            <option value="GRIEVANCE">Grievance Cell</option>
            <option value="REGIONAL_WEST">Western Regional Office</option>
          </select>
        </div>
      </div>

      {/* Evidence Table */}
      <div className="bg-paper border border-rule rounded overflow-hidden">
        {isLoading ? (
          <div className="py-12 text-center text-slate text-caption">Loading evidence metadata...</div>
        ) : records.length === 0 ? (
          <div className="py-12 text-center">
            <FileText className="w-8 h-8 text-slate mx-auto mb-2 opacity-50" />
            <div className="text-subhead font-medium text-ink">No evidence records indexed</div>
            <p className="text-body text-slate max-w-sm mx-auto mt-1">
              Documents submitted in response to official demands are automatically registered here.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-caption">
            <thead>
              <tr className="border-b border-rule bg-canvas/40 text-micro text-slate uppercase tracking-wider">
                <th className="py-2.5 px-4 font-semibold">Document ID & Title</th>
                <th className="py-2.5 px-4 font-semibold">Type</th>
                <th className="py-2.5 px-4 font-semibold">Institution</th>
                <th className="py-2.5 px-4 font-semibold">Source Case</th>
                <th className="py-2.5 px-4 font-semibold">Bureau</th>
                <th className="py-2.5 px-4 font-semibold">Verification Status</th>
                <th className="py-2.5 px-4 font-semibold">SHA-256 Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {records.map((doc) => (
                <tr key={doc.id} className="hover:bg-canvas/40 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-mono text-micro font-bold text-teal">{doc.documentNumber}</span>
                    <div className="font-semibold text-ink mt-0.5">{doc.title}</div>
                    <div className="text-micro text-slate line-clamp-1">{doc.description}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-micro text-slate">
                    {doc.documentType}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-ink">{doc.institutionName}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-micro text-teal font-semibold">
                      {doc.sourceCaseNumber}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-ink">{doc.originatingBureau}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-micro font-semibold ${
                        doc.verificationStatus === 'VERIFIED'
                          ? 'bg-moss-bg text-moss-text border border-moss-border'
                          : 'bg-canvas text-slate border border-rule'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-moss" />
                      {doc.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate">
                    {doc.hashSha256 ? `${doc.hashSha256.substring(0, 14)}...` : 'N/A'}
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
