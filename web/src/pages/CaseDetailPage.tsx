import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCaseDetail, useActionPreview, useAddAction, useTransferCase } from '../hooks/useCases.js';
import { useCreateCoordinationTask } from '../hooks/useCoordination.js';
import { ConflictModal } from '../components/conflicts/ConflictModal.js';
import {
  FolderOpen,
  Building2,
  ArrowLeft,
  AlertTriangle,
  ArrowRightLeft,
  Clock,
  ShieldAlert,
  Send,
  FileText,
  User,
  CheckCircle2
} from 'lucide-react';
import type { ActionType, ConflictItem, ConflictSeverity } from '@caselink/shared';

export const CaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: targetCase, isLoading, error } = useCaseDetail(id);
  const actionPreview = useActionPreview(id || '');
  const addAction = useAddAction(id || '');
  const transferCase = useTransferCase(id || '');
  const createCoordinationTask = useCreateCoordinationTask();

  // Action Form State
  const [actionType, setActionType] = useState<ActionType>('DOCUMENT_DEMAND');
  const [actionTitle, setActionTitle] = useState('Demand 3-Year Faculty Attendance Register & Form 16');
  const [actionDesc, setActionDesc] = useState('Demand certified copies of biometric raw attendance logs and Form 16 statements.');
  const [targetDoc, setTargetDoc] = useState('FACULTY_ATTENDANCE_REGISTER');
  const [actionError, setActionError] = useState('');

  // Conflict Modal State
  const [isConflictOpen, setIsConflictOpen] = useState(false);
  const [conflictSeverity, setConflictSeverity] = useState<ConflictSeverity>('NONE');
  const [conflictsList, setConflictsList] = useState<ConflictItem[]>([]);

  // Transfer Modal State
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [toBureau, setToBureau] = useState('POLICY');
  const [transferReason, setTransferReason] = useState('');

  if (isLoading) {
    return <div className="p-12 text-center text-slate text-caption">Loading case details...</div>;
  }

  if (error || !targetCase) {
    return (
      <div className="p-8 text-center bg-paper border border-rule rounded">
        <h2 className="text-subhead font-semibold text-brick">Case Not Found</h2>
        <p className="text-slate text-body mt-1">The requested case could not be retrieved.</p>
        <Link to="/cases" className="mt-4 inline-block text-teal text-caption font-semibold">
          Return to Cases
        </Link>
      </div>
    );
  }

  const handlePreviewAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');

    try {
      const previewRes = await actionPreview.mutateAsync({
        actionType,
        title: actionTitle,
        description: actionDesc,
        targetDocumentType: actionType === 'DOCUMENT_DEMAND' ? targetDoc : undefined
      });

      if (previewRes.hasConflict) {
        setConflictSeverity(previewRes.highestSeverity);
        setConflictsList(previewRes.conflicts);
        setIsConflictOpen(true);
      } else {
        // No conflicts: proceed directly
        await addAction.mutateAsync({
          type: actionType,
          title: actionTitle,
          description: actionDesc,
          targetDocumentType: actionType === 'DOCUMENT_DEMAND' ? targetDoc : undefined,
          conflictAcknowledged: false
        });
        alert('Action recorded and committed successfully into audit trail.');
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to evaluate action conflict.');
    }
  };

  const handleProceedWithReason = async (reason: string) => {
    try {
      await addAction.mutateAsync({
        type: actionType,
        title: actionTitle,
        description: actionDesc,
        targetDocumentType: actionType === 'DOCUMENT_DEMAND' ? targetDoc : undefined,
        conflictAcknowledged: true,
        overrideReason: reason
      });
      setIsConflictOpen(false);
      alert('Action recorded with override justification in audit log.');
    } catch (err: any) {
      setActionError(err.message || 'Failed to record action with override.');
    }
  };

  const handleCreateCoordinationFromConflict = async (conflict: ConflictItem) => {
    try {
      await createCoordinationTask.mutateAsync({
        institutionId: targetCase.institutionId,
        leadBureau: targetCase.bureau,
        participatingBureaus: [conflict.conflictingBureau],
        title: `Joint Cross-Bureau Resolution on ${targetCase.category.replace(/_/g, ' ')}`,
        description: `Aligning regulatory action between ${targetCase.caseNumber} and ${conflict.conflictingCaseNumber} to avoid duplicate or contradictory proceeding.`,
        relatedCaseIds: [targetCase.id, conflict.conflictingCaseId],
        dueDays: 14,
        dependencies: []
      });
      setIsConflictOpen(false);
      navigate('/tasks');
    } catch (err: any) {
      alert(`Failed to create coordination task: ${err.message}`);
    }
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferReason.trim()) return;

    try {
      await transferCase.mutateAsync({
        toBureau: toBureau as any,
        reason: transferReason.trim()
      });
      setIsTransferOpen(false);
    } catch (err: any) {
      alert(`Transfer failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center gap-2 text-caption">
        <Link to="/cases" className="text-slate hover:text-ink flex items-center gap-1 font-medium">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Cases</span>
        </Link>
        <span className="text-slate/50">/</span>
        <span className="font-mono text-teal font-semibold">{targetCase.caseNumber}</span>
      </div>

      {/* Case Header Card */}
      <div className="bg-paper border border-rule rounded p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-caption text-teal font-bold px-2 py-0.5 rounded bg-teal-light">
                {targetCase.caseNumber}
              </span>
              <span className="text-micro font-semibold px-2 py-0.5 rounded bg-canvas border border-rule text-slate">
                {targetCase.bureau}
              </span>
              <span
                className={`text-micro font-semibold px-2 py-0.5 rounded ${
                  targetCase.status === 'NOTICE_ISSUED'
                    ? 'bg-brick-bg text-brick-text border border-brick-border'
                    : 'bg-amber-bg text-amber-text border border-amber-border'
                }`}
              >
                {targetCase.status.replace(/_/g, ' ')}
              </span>
              {targetCase.priority === 'URGENT' && (
                <span className="text-micro font-semibold px-2 py-0.5 rounded bg-brick-bg text-brick-text border border-brick-border">
                  Urgent Priority
                </span>
              )}
            </div>

            <h1 className="text-title font-semibold text-ink font-serif mt-2">
              {targetCase.title}
            </h1>

            <div className="flex items-center gap-4 text-caption text-slate mt-1.5 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-teal" />
                <strong className="text-ink">{targetCase.institutionName}</strong>
                {targetCase.institutionAicteId && (
                  <span className="font-mono text-micro text-slate">({targetCase.institutionAicteId})</span>
                )}
              </span>
              <span>•</span>
              <span>Complainant: <strong className="text-ink">{targetCase.complainantType}</strong></span>
              <span>•</span>
              <span>Assigned: <strong className="text-ink">{targetCase.assignedOfficerName}</strong></span>
              <span>•</span>
              <span>Due: <strong className="font-mono tabular-nums text-ink">{new Date(targetCase.dueAt).toLocaleDateString()}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsTransferOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-medium border border-rule rounded bg-canvas text-slate hover:text-ink hover:border-slate transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Transfer Bureau</span>
            </button>
          </div>
        </div>

        {/* Narrative Description */}
        <div className="mt-4 pt-4 border-t border-rule text-body text-ink bg-canvas/30 p-3.5 rounded">
          <span className="text-micro font-semibold text-slate uppercase block mb-1">
            Grievance Narrative / Allegations on Record:
          </span>
          {targetCase.description}
          {targetCase.issueTags?.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
              <span className="text-micro text-slate">Issue Tags:</span>
              {targetCase.issueTags.map((tag) => (
                <span key={tag} className="text-micro font-mono bg-paper px-2 py-0.5 rounded border border-rule text-slate">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Split Grid: Actions Timeline vs Action Dispatcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): History & Existing Actions */}
        <div className="lg:col-span-7 space-y-6">
          {/* Actions on Record */}
          <div className="bg-paper border border-rule rounded p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <h3 className="font-semibold text-subhead text-ink">Official Regulatory Actions on Record</h3>
              <span className="text-micro text-slate">{targetCase.actions?.length || 0} Actions</span>
            </div>

            {targetCase.actions?.length === 0 ? (
              <div className="py-6 text-center text-slate text-caption">
                No formal notices or document demands recorded yet on this case.
              </div>
            ) : (
              <div className="space-y-3">
                {targetCase.actions.map((act) => (
                  <div key={act.id} className="border border-rule rounded p-3.5 bg-canvas/30 text-caption space-y-1.5">
                    <div className="flex items-center justify-between text-micro text-slate">
                      <span className="font-semibold text-ink px-1.5 py-0.5 rounded bg-teal-light text-teal">
                        {act.type.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(act.at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="font-semibold text-ink">{act.title}</div>
                    <p className="text-slate text-micro">{act.description}</p>

                    {act.overrideReason && (
                      <div className="mt-2 p-2 rounded bg-amber-bg border border-amber-border text-amber-text text-micro">
                        <span className="font-semibold">Conflict Override Rationale:</span> {act.overrideReason}
                      </div>
                    )}

                    <div className="pt-2 border-t border-rule/60 text-micro text-slate flex items-center justify-between">
                      <span>Issued by: <strong className="text-ink">{act.issuedByOfficerName}</strong> ({act.bureau})</span>
                      {act.targetDocumentType && (
                        <span className="font-mono text-teal">Target: {act.targetDocumentType}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transfer History (Ping-Pong tracking) */}
          {targetCase.transferHistory?.length > 0 && (
            <div className="bg-paper border border-rule rounded p-5 space-y-3">
              <div className="flex items-center gap-2 text-subhead font-semibold text-ink border-b border-rule pb-2">
                <ArrowRightLeft className="w-4 h-4 text-amber" />
                <h3>Inter-Bureau Transfer History (Ping-Pong Tracking)</h3>
              </div>
              <div className="space-y-2">
                {targetCase.transferHistory.map((tr, idx) => (
                  <div key={idx} className="p-3 border border-rule rounded bg-canvas/40 text-caption">
                    <div className="flex items-center justify-between text-micro text-slate">
                      <span>From <strong className="text-ink">{tr.fromBureau}</strong> → To <strong className="text-teal">{tr.toBureau}</strong></span>
                      <span className="font-mono tabular-nums">{new Date(tr.transferredAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-micro text-slate mt-1">Reason: {tr.reason}</p>
                    <div className="text-[11px] text-slate/75 mt-0.5">Authorized by: {tr.transferredBy}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Pre-Action Dispatch Box */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-paper border border-rule rounded p-5 space-y-4">
            <div className="border-b border-rule pb-2.5">
              <h3 className="font-semibold text-subhead text-ink">Take Regulatory Action</h3>
              <p className="text-micro text-slate mt-0.5">
                Evaluates cross-bureau conflicts before dispatching notice.
              </p>
            </div>

            {actionError && (
              <div className="p-2.5 rounded bg-brick-bg border border-brick-border text-brick-text text-micro font-medium">
                {actionError}
              </div>
            )}

            <form onSubmit={handlePreviewAction} className="space-y-3 text-caption">
              <div>
                <label className="font-semibold text-ink block mb-1">Proposed Action Type *</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as ActionType)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none font-medium"
                >
                  <option value="DOCUMENT_DEMAND">Demand Document / Attendance Register</option>
                  <option value="NOTICE_ISSUED">Issue Formal Show Cause Notice</option>
                  <option value="SURPRISE_INSPECTION">Order Physical Surprise Inspection</option>
                  <option value="HEARING_SUMMONS">Summons for Hearing</option>
                  <option value="CLOSURE_RECOMMENDED">Recommend Closure / No Further Action</option>
                </select>
              </div>

              {actionType === 'DOCUMENT_DEMAND' && (
                <div>
                  <label className="font-semibold text-ink block mb-1">Target Document Type *</label>
                  <select
                    value={targetDoc}
                    onChange={(e) => setTargetDoc(e.target.value)}
                    className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none font-mono text-micro"
                  >
                    <option value="FACULTY_ATTENDANCE_REGISTER">FACULTY_ATTENDANCE_REGISTER (Biometric Register)</option>
                    <option value="FIRE_SAFETY_NOC">FIRE_SAFETY_NOC (Municipal Fire Certificate)</option>
                    <option value="AFFILIATION_CERTIFICATE">AFFILIATION_CERTIFICATE (University Affiliation)</option>
                    <option value="LAND_DEED">LAND_DEED (Campus Ownership Records)</option>
                    <option value="SALARY_BANK_STATEMENT">SALARY_BANK_STATEMENT (Disbursement Proof)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="font-semibold text-ink block mb-1">Action Title *</label>
                <input
                  type="text"
                  value={actionTitle}
                  onChange={(e) => setActionTitle(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">Action Description / Notice Content *</label>
                <textarea
                  rows={3}
                  value={actionDesc}
                  onChange={(e) => setActionDesc(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  required
                />
              </div>

              <div className="pt-2 border-t border-rule">
                <button
                  type="submit"
                  disabled={actionPreview.isPending || addAction.isPending}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {actionPreview.isPending
                      ? 'Checking Cross-Bureau Conflicts...'
                      : 'Preview & Commit Action'}
                  </span>
                </button>
                <p className="text-micro text-slate text-center mt-1.5">
                  Pre-Action compatibility matrix runs automatically before submission.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Pre-Action Conflict Warning Modal */}
      <ConflictModal
        isOpen={isConflictOpen}
        onClose={() => setIsConflictOpen(false)}
        severity={conflictSeverity}
        conflicts={conflictsList}
        proposedActionTitle={actionTitle}
        onProceedWithReason={handleProceedWithReason}
        onCreateCoordinationTask={handleCreateCoordinationFromConflict}
        onReviewExistingEvidence={() => navigate('/evidence')}
      />

      {/* Bureau Transfer Modal */}
      {isTransferOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="bg-paper border border-rule rounded p-5 max-w-md w-full space-y-4">
            <h3 className="font-semibold text-subhead text-ink">Transfer Case to Another Bureau</h3>
            <form onSubmit={handleExecuteTransfer} className="space-y-3 text-caption">
              <div>
                <label className="font-semibold text-ink block mb-1">Target Bureau</label>
                <select
                  value={toBureau}
                  onChange={(e) => setToBureau(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                >
                  <option value="POLICY">Policy & Academic Bureau</option>
                  <option value="APPROVAL">Approval Bureau</option>
                  <option value="GRIEVANCE">Grievance Cell</option>
                  <option value="VIGILANCE">Vigilance Cell</option>
                  <option value="REGIONAL_WEST">Western Regional Office</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">Transfer Rationale *</label>
                <textarea
                  rows={3}
                  placeholder="State jurisdictional reason for transferring this case..."
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-rule">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="px-3 py-1.5 border border-rule rounded bg-canvas text-slate hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={transferCase.isPending}
                  className="px-4 py-1.5 font-semibold rounded bg-teal text-paper hover:bg-teal-hover"
                >
                  {transferCase.isPending ? 'Transferring...' : 'Confirm Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
