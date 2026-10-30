import React, { useState } from 'react';
import { useCoordinationTasks, useCreateCoordinationTask, useUpdateTaskStatus } from '../hooks/useCoordination.js';
import { useInstitutions } from '../hooks/useInstitutions.js';
import {
  CheckSquare,
  PlusCircle,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  ArrowRight
} from 'lucide-react';
import type { Bureau } from '@caselink/shared';

export const CoordinationTasksPage: React.FC = () => {
  const { data: tasksData, isLoading } = useCoordinationTasks();
  const { data: instData } = useInstitutions();
  const createTask = useCreateCoordinationTask();
  const updateStatus = useUpdateTaskStatus('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [institutionId, setInstitutionId] = useState('');
  const [leadBureau, setLeadBureau] = useState<Bureau>('APPROVAL');
  const [partBureau, setPartBureau] = useState<Bureau>('GRIEVANCE');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDays, setDueDays] = useState(14);
  const [formError, setFormError] = useState('');

  const tasks = tasksData?.tasks || [];
  const institutions = instData?.institutions || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!institutionId || !title.trim() || !description.trim()) {
      setFormError('Please fill in all required fields.');
      return;
    }

    try {
      await createTask.mutateAsync({
        institutionId,
        leadBureau,
        participatingBureaus: [partBureau],
        title: title.trim(),
        description: description.trim(),
        relatedCaseIds: ['manual_task'],
        dueDays,
        dependencies: []
      });
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
    } catch (err: any) {
      setFormError(err.message || 'Failed to create task.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Cross-Bureau Coordination Workspace</h1>
          <p className="text-body text-slate mt-0.5">
            Coordinate inter-bureau joint investigations, shared document demands, and synchronous regulatory milestones.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Coordination Task</span>
        </button>
      </div>

      {/* Task List */}
      <div className="bg-paper border border-rule rounded overflow-hidden">
        <div className="px-5 py-3.5 border-b border-rule bg-canvas/40 flex items-center justify-between">
          <div className="font-semibold text-subhead text-ink">Active Coordination Tasks</div>
          <span className="text-micro bg-paper px-2 py-0.5 rounded border border-rule text-slate">
            {tasks.length} Tasks
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-slate text-caption">Loading coordination tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="py-12 text-center">
            <CheckSquare className="w-8 h-8 text-slate mx-auto mb-2 opacity-50" />
            <div className="text-subhead font-medium text-ink">No active coordination tasks</div>
            <p className="text-body text-slate max-w-sm mx-auto mt-1">
              Cross-bureau tasks can be initiated from pre-action conflict alerts or directly here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-rule">
            {tasks.map((task) => (
              <div key={task.id} className="p-5 hover:bg-canvas/40 transition-colors space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-micro font-bold text-teal px-2 py-0.5 rounded bg-teal-light">
                        {task.taskNumber}
                      </span>
                      <span
                        className={`text-micro font-medium px-2 py-0.5 rounded ${
                          task.status === 'COMPLETED'
                            ? 'bg-moss-bg text-moss-text border border-moss-border'
                            : task.status === 'IN_PROGRESS'
                            ? 'bg-amber-bg text-amber-text border border-amber-border'
                            : 'bg-canvas text-slate border border-rule'
                        }`}
                      >
                        {task.status}
                      </span>
                      <span className="text-micro text-slate">Due: <strong className="font-mono text-ink">{new Date(task.dueAt).toLocaleDateString()}</strong></span>
                    </div>

                    <h3 className="font-semibold text-subhead text-ink mt-1.5">{task.title}</h3>
                    <p className="text-caption text-slate mt-0.5">{task.description}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-rule/60 flex items-center justify-between flex-wrap gap-2 text-micro text-slate">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span>Institution: <strong className="text-ink">{task.institutionName}</strong></span>
                    <span>Lead Bureau: <strong className="text-teal">{task.leadBureau}</strong></span>
                    <span>Participants: <strong className="text-ink">{task.participatingBureaus.join(', ')}</strong></span>
                    <span>Owner: <strong className="text-ink">{task.ownerOfficerName}</strong></span>
                  </div>

                  {task.status !== 'COMPLETED' && (
                    <button
                      onClick={() => {
                        const summary = prompt('Enter completion outcome summary:');
                        if (summary) {
                          updateStatus.mutateAsync({ status: 'COMPLETED', outcomeSummary: summary });
                        }
                      }}
                      className="px-2.5 py-1 text-micro font-semibold border border-moss text-moss rounded hover:bg-moss hover:text-paper transition-colors"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="bg-paper border border-rule rounded p-6 max-w-lg w-full space-y-4">
            <h3 className="font-semibold text-subhead text-ink">Create Cross-Bureau Coordination Task</h3>
            {formError && (
              <div className="p-2 rounded bg-brick-bg border border-brick-border text-brick-text text-micro">
                {formError}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-3 text-caption">
              <div>
                <label className="font-semibold text-ink block mb-1">Target Institution *</label>
                <select
                  value={institutionId}
                  onChange={(e) => setInstitutionId(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  required
                >
                  <option value="">-- Select Institution --</option>
                  {institutions.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-ink block mb-1">Lead Bureau</label>
                  <select
                    value={leadBureau}
                    onChange={(e) => setLeadBureau(e.target.value as any)}
                    className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  >
                    <option value="APPROVAL">Approval Bureau</option>
                    <option value="GRIEVANCE">Grievance Cell</option>
                    <option value="POLICY">Policy & Academic</option>
                    <option value="REGIONAL_WEST">Western Regional Office</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-ink block mb-1">Participating Bureau</label>
                  <select
                    value={partBureau}
                    onChange={(e) => setPartBureau(e.target.value as any)}
                    className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  >
                    <option value="GRIEVANCE">Grievance Cell</option>
                    <option value="APPROVAL">Approval Bureau</option>
                    <option value="POLICY">Policy & Academic</option>
                    <option value="REGIONAL_WEST">Western Regional Office</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">Task Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Joint Inquiry on Mechanical Dept Attendance Falsification"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">Scope & Joint Action Plan *</label>
                <textarea
                  rows={3}
                  placeholder="Specify coordination milestones, shared document verification scope..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-canvas border border-rule rounded p-2 text-ink focus:border-teal outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-rule">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 border border-rule rounded bg-canvas text-slate hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createTask.isPending}
                  className="px-4 py-1.5 font-semibold rounded bg-teal text-paper hover:bg-teal-hover"
                >
                  {createTask.isPending ? 'Creating...' : 'Establish Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
