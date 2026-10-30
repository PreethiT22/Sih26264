import React, { useState } from 'react';
import { useInstitutions } from '../hooks/useInstitutions.js';
import { useCases } from '../hooks/useCases.js';
import { useRelationships } from '../hooks/useRelationships.js';
import { useCoordinationTasks } from '../hooks/useCoordination.js';
import {
  GitFork,
  Building2,
  FolderOpen,
  CheckSquare,
  AlertTriangle,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

export const RelationshipMapPage: React.FC = () => {
  const { data: instData } = useInstitutions();
  const { data: casesData } = useCases();
  const { data: relsData } = useRelationships();
  const { data: tasksData } = useCoordinationTasks();

  const [selectedNode, setSelectedNode] = useState<any>(null);

  const institutions = instData?.institutions || [];
  const cases = casesData?.cases || [];
  const relationships = relsData?.relationships || [];
  const tasks = tasksData?.tasks || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Institution Case Relationship Map</h1>
          <p className="text-body text-slate mt-0.5">
            Visual topology mapping cross-bureau connections, confirmed links, suggested relationships, and coordination bridges.
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-paper border border-rule rounded p-3 flex items-center justify-between gap-4 flex-wrap text-caption">
        <div className="flex items-center gap-4 flex-wrap text-micro">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-teal" />
            <strong className="text-ink">Institution Hub</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-bluegrey" />
            <strong className="text-ink">Grievance Case</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-moss" />
            <strong className="text-moss-text font-semibold">Confirmed Link</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-bluegrey border-dashed border-t" />
            <strong className="text-bluegrey-text font-semibold">Suggested Match (Awaiting Review)</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-amber" />
            <strong className="text-amber-text font-semibold">Coordination Task Link</strong>
          </span>
        </div>
      </div>

      {/* Graph Visualizer Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-paper border border-rule rounded p-6 min-h-[500px] flex flex-col justify-between overflow-hidden relative">
          <div className="text-caption font-semibold text-slate mb-4">
            Interactive Regulatory Topological Graph
          </div>

          {/* SVG Visual Graph */}
          <div className="flex-1 flex items-center justify-center">
            <svg className="w-full h-[420px]" viewBox="0 0 700 420">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#D3DAE1" />
                </marker>
              </defs>

              {/* Institution 1 (MIT Pune Hub) */}
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'INSTITUTION', name: 'MIT Pune', aicteId: '1-44910291', casesCount: 3 })}>
                <circle cx="200" cy="200" r="32" fill="#1B5E73" />
                <text x="200" y="205" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600">MIT Pune</text>
              </g>

              {/* Cases for MIT Pune */}
              {/* Case 41 */}
              <line x1="200" y1="200" x2="100" y2="100" stroke="#D3DAE1" strokeWidth="2" />
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'CASE', caseNumber: 'CASE-2026-0041', bureau: 'APPROVAL', title: 'Ghost Faculty Scrutiny' })}>
                <rect x="50" y="80" width="100" height="40" rx="4" fill="#4A6B82" />
                <text x="100" y="105" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">CASE-0041 (APP)</text>
              </g>

              {/* Case 42 */}
              <line x1="200" y1="200" x2="300" y2="100" stroke="#D3DAE1" strokeWidth="2" />
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'CASE', caseNumber: 'CASE-2026-0042', bureau: 'GRIEVANCE', title: 'Unpaid Salaries & Fake Attendance' })}>
                <rect x="250" y="80" width="100" height="40" rx="4" fill="#4A6B82" />
                <text x="300" y="105" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">CASE-0042 (GRIEV)</text>
              </g>

              {/* Suggested link between Case 41 and Case 42 */}
              <line x1="150" y1="100" x2="250" y2="100" stroke="#B26A00" strokeWidth="2.5" strokeDasharray="5,5" />
              <text x="200" y="92" textAnchor="middle" fill="#B26A00" fontSize="10" fontWeight="700">88% SUGGESTED</text>

              {/* Case 43 */}
              <line x1="200" y1="200" x2="100" y2="300" stroke="#D3DAE1" strokeWidth="2" />
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'CASE', caseNumber: 'CASE-2026-0043', bureau: 'REGIONAL_WEST', title: 'Fire Safety NOC Expiry' })}>
                <rect x="50" y="280" width="100" height="40" rx="4" fill="#52606D" />
                <text x="100" y="305" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">CASE-0043 (RO)</text>
              </g>

              {/* Coordination Task Bridge between Case 41 and 42 */}
              <path d="M 100 120 Q 200 150 300 120" fill="none" stroke="#2D7355" strokeWidth="2.5" />
              <text x="200" y="150" textAnchor="middle" fill="#2D7355" fontSize="10" fontWeight="700">TASK-0012 (JOINT AUDIT)</text>

              {/* Institution 2 (Delhi Global Hub) */}
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'INSTITUTION', name: 'Delhi Global College', aicteId: '1-78901234', casesCount: 2 })}>
                <circle cx="520" cy="200" r="32" fill="#1B5E73" />
                <text x="520" y="205" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600">Delhi Global</text>
              </g>

              {/* Case 81 */}
              <line x1="520" y1="200" x2="440" y2="300" stroke="#D3DAE1" strokeWidth="2" />
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'CASE', caseNumber: 'CASE-2026-0081', bureau: 'GRIEVANCE', title: 'Capitation Fee Extortion' })}>
                <rect x="390" y="280" width="100" height="40" rx="4" fill="#A3362B" />
                <text x="440" y="305" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">CASE-0081 (SCN)</text>
              </g>

              {/* Case 82 */}
              <line x1="520" y1="200" x2="600" y2="300" stroke="#D3DAE1" strokeWidth="2" />
              <g className="cursor-pointer" onClick={() => setSelectedNode({ type: 'CASE', caseNumber: 'CASE-2026-0082', bureau: 'APPROVAL', title: 'Hostel Deposit Policy' })}>
                <rect x="550" y="280" width="100" height="40" rx="4" fill="#4A6B82" />
                <text x="600" y="305" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">CASE-0082 (APP)</text>
              </g>

              {/* Conflict Bridge between Case 81 and 82 */}
              <line x1="490" y1="300" x2="550" y2="300" stroke="#A3362B" strokeWidth="2.5" strokeDasharray="3,3" />
              <text x="520" y="293" textAnchor="middle" fill="#A3362B" fontSize="10" fontWeight="700">CONTRADICTION</text>
            </svg>
          </div>
        </div>

        {/* Right Column (4 cols): Selected Node Inspector */}
        <div className="lg:col-span-4 bg-paper border border-rule rounded p-5 space-y-4">
          <div className="border-b border-rule pb-2.5">
            <h3 className="font-semibold text-subhead text-ink">Entity Inspector</h3>
            <p className="text-micro text-slate">Click any node or connection on the map</p>
          </div>

          {!selectedNode ? (
            <div className="py-12 text-center text-slate text-caption">
              Select an institution hub, complaint node, or relationship link to view its regulatory metadata.
            </div>
          ) : (
            <div className="space-y-3 text-caption">
              <div>
                <span className="text-micro text-slate">Entity Type:</span>
                <div className="font-semibold text-teal">{selectedNode.type}</div>
              </div>

              {selectedNode.type === 'INSTITUTION' ? (
                <>
                  <div>
                    <span className="text-micro text-slate">Institution:</span>
                    <div className="font-semibold text-ink text-subhead">{selectedNode.name}</div>
                  </div>
                  <div>
                    <span className="text-micro text-slate">AICTE ID:</span>
                    <div className="font-mono text-ink">{selectedNode.aicteId}</div>
                  </div>
                  <div>
                    <span className="text-micro text-slate">Active Cases on Record:</span>
                    <div className="font-semibold text-brick-text">{selectedNode.casesCount} Cases</div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-micro text-slate">Case Number:</span>
                    <div className="font-mono font-bold text-teal">{selectedNode.caseNumber}</div>
                  </div>
                  <div>
                    <span className="text-micro text-slate">Responsible Bureau:</span>
                    <div className="font-semibold text-ink">{selectedNode.bureau}</div>
                  </div>
                  <div>
                    <span className="text-micro text-slate">Allegation Subject:</span>
                    <div className="font-medium text-ink">{selectedNode.title}</div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
