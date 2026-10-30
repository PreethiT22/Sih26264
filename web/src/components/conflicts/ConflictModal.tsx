import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, X, ShieldAlert, ArrowRight } from 'lucide-react';
import type { ConflictItem, ConflictSeverity } from '@caselink/shared';

interface ConflictModalProps {
  isOpen: boolean;
  onClose: () => void;
  severity: ConflictSeverity;
  conflicts: ConflictItem[];
  proposedActionTitle: string;
  onProceedWithReason: (reason: string) => void;
  onCreateCoordinationTask: (conflict: ConflictItem) => void;
  onReviewExistingEvidence: (caseId: string) => void;
  isSubmitting?: boolean;
}

export const ConflictModal: React.FC<ConflictModalProps> = ({
  isOpen,
  onClose,
  severity,
  conflicts,
  proposedActionTitle,
  onProceedWithReason,
  onCreateCoordinationTask,
  onReviewExistingEvidence,
  isSubmitting = false
}) => {
  const [selectedOption, setSelectedOption] = useState<'COORDINATE' | 'REVIEW' | 'PROCEED' | 'DEFER'>('COORDINATE');
  const [overrideReason, setOverrideReason] = useState('');
  const [errorText, setErrorText] = useState('');

  if (!isOpen || conflicts.length === 0) return null;

  const topConflict = conflicts[0];
  const isContradiction = severity === 'CONTRADICTION';

  const handleConfirm = () => {
    setErrorText('');
    if (selectedOption === 'PROCEED') {
      if (!overrideReason.trim() || overrideReason.trim().length < 15) {
        setErrorText('Please provide a mandatory justification of at least 15 characters to override this conflict.');
        return;
      }
      onProceedWithReason(overrideReason.trim());
    } else if (selectedOption === 'COORDINATE') {
      onCreateCoordinationTask(topConflict);
    } else if (selectedOption === 'REVIEW') {
      onReviewExistingEvidence(topConflict.conflictingCaseId);
    } else {
      onClose(); // Defer
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[1px] p-4">
      <div className="bg-paper border border-rule rounded shadow-lg max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header Bar */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isContradiction
              ? 'bg-brick-bg border-brick-border text-brick-text'
              : 'bg-amber-bg border-amber-border text-amber-text'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isContradiction ? (
              <AlertCircle className="w-5 h-5 text-brick flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber flex-shrink-0" />
            )}
            <div>
              <h2 className="text-subhead font-semibold leading-tight">
                {isContradiction ? 'Possible Contradiction Warning' : 'Possible Duplicate Request Warning'}
              </h2>
              <p className="text-micro mt-0.5 opacity-90">
                AICTE Pre-Action Conflict Prevention Check (SIH Problem Statement 26264)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate hover:text-ink p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conflict Details Panel */}
        <div className="p-6 space-y-4 text-body text-ink">
          {/* Target Action Context */}
          <div className="text-caption">
            <span className="text-slate font-medium">Proposed Action:</span>{' '}
            <span className="font-semibold text-ink">"{proposedActionTitle}"</span>
          </div>

          {/* Conflicting Bureau Activity Box */}
          <div className="border border-rule rounded p-4 bg-canvas/40 space-y-2">
            <div className="flex items-center justify-between text-micro text-slate">
              <span className="font-semibold text-ink">Existing Conflicting Bureau Activity</span>
              <span className="font-mono bg-paper px-2 py-0.5 rounded border border-rule">
                {topConflict.conflictingCaseNumber}
              </span>
            </div>

            <p className="text-caption font-medium text-ink">
              {topConflict.ruleDescription}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-2 text-micro border-t border-rule">
              <div>
                <span className="text-slate">Responsible Bureau:</span>{' '}
                <span className="font-medium text-ink">{topConflict.conflictingBureau}</span>
              </div>
              <div>
                <span className="text-slate">Action Date:</span>{' '}
                <span className="font-medium tabular-nums text-ink">
                  {new Date(topConflict.conflictingActionDate).toLocaleDateString()} ({topConflict.daysSinceConflictingAction} days ago)
                </span>
              </div>
              <div className="col-span-2 text-micro">
                <span className="text-slate">Triggered Rule:</span>{' '}
                <span className="font-mono text-slate">{topConflict.ruleCode}</span>
              </div>
            </div>
          </div>

          {/* Recommendation Guidance */}
          <div className="text-caption bg-teal-light/40 border border-teal/20 rounded p-3 text-teal flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-teal" />
            <div>
              <span className="font-semibold">Recommended Course:</span>{' '}
              {topConflict.recommendation}
            </div>
          </div>

          {/* 4 Interactive Resolution Options */}
          <div className="space-y-2 pt-2">
            <label className="text-caption font-semibold text-ink block">
              How would you like to proceed?
            </label>

            <div className="space-y-1.5 text-caption">
              {/* Option 1: Coordinate */}
              <label
                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition-colors ${
                  selectedOption === 'COORDINATE'
                    ? 'border-teal bg-teal-light/30'
                    : 'border-rule hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="conflictOption"
                  checked={selectedOption === 'COORDINATE'}
                  onChange={() => setSelectedOption('COORDINATE')}
                  className="mt-0.5 text-teal"
                />
                <div>
                  <span className="font-semibold text-ink">
                    Coordinate: Create Cross-Bureau Coordination Task (Recommended)
                  </span>
                  <p className="text-micro text-slate">
                    Form an inter-bureau coordination task with {topConflict.conflictingBureau} to align regulatory decisions and share evidence.
                  </p>
                </div>
              </label>

              {/* Option 2: Review Existing */}
              <label
                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition-colors ${
                  selectedOption === 'REVIEW'
                    ? 'border-teal bg-teal-light/30'
                    : 'border-rule hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="conflictOption"
                  checked={selectedOption === 'REVIEW'}
                  onChange={() => setSelectedOption('REVIEW')}
                  className="mt-0.5 text-teal"
                />
                <div>
                  <span className="font-semibold text-ink">
                    Review Existing: Inspect Evidence in {topConflict.conflictingCaseNumber}
                  </span>
                  <p className="text-micro text-slate">
                    Check permitted documents and responses already on record before dispatching another notice.
                  </p>
                </div>
              </label>

              {/* Option 3: Proceed with Reason */}
              <label
                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition-colors ${
                  selectedOption === 'PROCEED'
                    ? 'border-teal bg-teal-light/30'
                    : 'border-rule hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="conflictOption"
                  checked={selectedOption === 'PROCEED'}
                  onChange={() => setSelectedOption('PROCEED')}
                  className="mt-0.5 text-teal"
                />
                <div className="flex-1">
                  <span className="font-semibold text-ink">
                    Proceed Independently (Mandatory Justification Required)
                  </span>
                  <p className="text-micro text-slate">
                    Record a defensible reason into the tamper-evident audit trail explaining why this separate action is required.
                  </p>

                  {selectedOption === 'PROCEED' && (
                    <div className="mt-2.5">
                      <textarea
                        rows={2}
                        placeholder="State legal or regulatory rationale for overriding duplicate/contradiction warning (e.g. inquiry pertains to different academic period)..."
                        value={overrideReason}
                        onChange={(e) => setOverrideReason(e.target.value)}
                        className="w-full text-caption p-2 bg-paper border border-rule rounded focus:border-teal outline-none"
                      />
                      {errorText && <div className="text-micro text-brick font-medium mt-1">{errorText}</div>}
                    </div>
                  )}
                </div>
              </label>

              {/* Option 4: Defer */}
              <label
                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition-colors ${
                  selectedOption === 'DEFER'
                    ? 'border-teal bg-teal-light/30'
                    : 'border-rule hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="conflictOption"
                  checked={selectedOption === 'DEFER'}
                  onChange={() => setSelectedOption('DEFER')}
                  className="mt-0.5 text-teal"
                />
                <div>
                  <span className="font-semibold text-ink">Defer: Postpone Proposed Action</span>
                  <p className="text-micro text-slate">
                    Hold action pending outcome of ongoing committee meeting or investigation.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3.5 bg-canvas/60 border-t border-rule flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-caption font-medium border border-rule rounded bg-paper text-slate hover:text-ink transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors disabled:opacity-50"
          >
            <span>Confirm Decision & Proceed</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
