import React, { useState } from 'react';
import { X, Building2, CheckCircle2 } from 'lucide-react';
import { useInstitutions } from '../../hooks/useInstitutions.js';
import { useCreateCase } from '../../hooks/useCases.js';
import type { CaseCategory, CasePriority } from '@caselink/shared';

interface NewCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultInstitutionId?: string;
}

export const NewCaseModal: React.FC<NewCaseModalProps> = ({
  isOpen,
  onClose,
  defaultInstitutionId
}) => {
  const { data: institutionsData } = useInstitutions();
  const createCase = useCreateCase();

  const [institutionId, setInstitutionId] = useState(defaultInstitutionId || '');
  const [category, setCategory] = useState<CaseCategory>('FACULTY_SHORTAGE');
  const [priority, setPriority] = useState<CasePriority>('MEDIUM');
  const [complainantType, setComplainantType] = useState<'Student' | 'Faculty' | 'Parent' | 'Anonymous' | 'Inspection Team' | 'Whistleblower' | 'Official'>('Faculty');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [dueDays, setDueDays] = useState(30);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!institutionId) {
      setErrorMessage('Please select a target institution.');
      return;
    }
    if (!title.trim() || title.length < 5) {
      setErrorMessage('Title must be at least 5 characters.');
      return;
    }
    if (!description.trim() || description.length < 15) {
      setErrorMessage('Description must be at least 15 characters.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    try {
      await createCase.mutateAsync({
        institutionId,
        category,
        priority,
        complainantType,
        title: title.trim(),
        description: description.trim(),
        issueTags: tags,
        dueDays
      });
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to register complaint case.');
    }
  };

  const institutions = institutionsData?.institutions || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-[1px] p-4">
      <div className="bg-paper border border-rule rounded shadow-lg max-w-xl w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal" />
            <h2 className="text-subhead font-semibold text-ink">Register New Grievance Complaint</h2>
          </div>
          <button onClick={onClose} className="text-slate hover:text-ink p-1 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-caption">
          {errorMessage && (
            <div className="p-2.5 rounded bg-brick-bg border border-brick-border text-brick-text text-micro font-medium">
              {errorMessage}
            </div>
          )}

          {/* Target Institution Selection */}
          <div>
            <label className="font-semibold text-ink block mb-1">Target Institution *</label>
            <select
              value={institutionId}
              onChange={(e) => setInstitutionId(e.target.value)}
              className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              required
            >
              <option value="">-- Select Target AICTE Institution --</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name} {inst.aicteId ? `(${inst.aicteId})` : ''} - {inst.city}, {inst.state}
                </option>
              ))}
            </select>
          </div>

          {/* Category & Complainant Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-ink block mb-1">Regulatory Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CaseCategory)}
                className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              >
                <option value="FACULTY_SHORTAGE">Faculty Shortage / Ghost Faculty</option>
                <option value="INFRASTRUCTURE_DEFICIENCY">Infrastructure Deficiency</option>
                <option value="EXCESS_FEES">Excess Fees & Capitation</option>
                <option value="ADMISSION_IRREGULARITY">Admission Irregularity</option>
                <option value="HARASSMENT_RAGGING">Ragging & Harassment</option>
                <option value="FAKE_DOCUMENTS">Fake Affiliation / Documents</option>
                <option value="UNAPPROVED_PROGRAMME">Unapproved Programme</option>
                <option value="GOVERNANCE_MALPRACTICE">Governance Malpractice</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-ink block mb-1">Complainant Origin</label>
              <select
                value={complainantType}
                onChange={(e) => setComplainantType(e.target.value as any)}
                className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              >
                <option value="Faculty">Faculty Member</option>
                <option value="Student">Student</option>
                <option value="Parent">Parent / Guardian</option>
                <option value="Anonymous">Anonymous Letter</option>
                <option value="Inspection Team">Official Inspection Team</option>
                <option value="Whistleblower">Whistleblower Alert</option>
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="font-semibold text-ink block mb-1">Complaint Title *</label>
            <input
              type="text"
              placeholder="e.g. Scrutiny on Ghost Adjunct Faculty in Electrical Engineering"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="font-semibold text-ink block mb-1">Grievance Narrative / Evidence Description *</label>
            <textarea
              rows={3}
              placeholder="Detailed allegations, dates of inspection or complaints, departments affected..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              required
            />
          </div>

          {/* Tags & Due Days */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="font-semibold text-ink block mb-1">Issue Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="phantom_faculty, biometric_fraud, unpaid_dues"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              />
            </div>

            <div>
              <label className="font-semibold text-ink block mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as CasePriority)}
                className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-3 border-t border-rule flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 font-medium border border-rule rounded bg-canvas text-slate hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createCase.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{createCase.isPending ? 'Registering...' : 'Register Complaint'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
