import React from 'react';

interface ModulePlaceholderProps {
  title: string;
  milestone: string;
  description: string;
}

export const ModulePlaceholder: React.FC<ModulePlaceholderProps> = ({
  title,
  milestone,
  description
}) => {
  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div>
        <h1 className="text-title font-semibold text-ink">{title}</h1>
        <p className="text-body text-slate mt-0.5">{description}</p>
      </div>

      <div className="bg-paper border border-rule rounded p-8 text-center">
        <span className="inline-block px-2.5 py-1 text-micro font-medium bg-teal-light text-teal rounded mb-2">
          Milestone: {milestone}
        </span>
        <h3 className="text-subhead font-medium text-ink">Scheduled for Vertical Slice Implementation</h3>
        <p className="text-body text-slate max-w-md mx-auto mt-1">
          This view will be fully connected end-to-end with server schemas, database writes, and audit tracking in {milestone}.
        </p>
      </div>
    </div>
  );
};
