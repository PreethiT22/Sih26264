import React from 'react';
import { useDashboardStats, useReports } from '../hooks/useDashboard.js';
import {
  BarChart3,
  Download,
  Building2,
  Clock,
  Layers,
  FileSpreadsheet
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { data: stats, isLoading: isStatsLoading } = useDashboardStats();
  const { data: reportsData } = useReports();

  const handleExportCSV = () => {
    if (!reportsData?.reports || reportsData.reports.length === 0) {
      alert('No reports data available to export.');
      return;
    }

    const headers = [
      'Case Number',
      'Institution Name',
      'Bureau',
      'Category',
      'Status',
      'Priority',
      'Received Date',
      'Due Date',
      'Actions Count',
      'Transfers Count'
    ];

    const rows = reportsData.reports.map((r) => [
      r.caseNumber,
      `"${r.institutionName.replace(/"/g, '""')}"`,
      r.bureau,
      r.category,
      r.status,
      r.priority,
      r.receivedAt,
      r.dueAt,
      r.actionsCount,
      r.transfersCount
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `caselink_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title font-semibold text-ink font-serif">Statistical Reports & Workload Analytics</h1>
          <p className="text-body text-slate mt-0.5">
            Cross-bureau regulatory workload distributions, aging metrics, and category trend breakdowns.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-caption font-semibold rounded bg-teal text-paper hover:bg-teal-hover transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Grid: Bureau Breakdown & Aging */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bureau Workload */}
        <div className="bg-paper border border-rule rounded p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-rule pb-2.5">
            <Layers className="w-4 h-4 text-teal" />
            <h3 className="font-semibold text-subhead text-ink">Bureau Workload Distribution</h3>
          </div>

          <table className="w-full text-left border-collapse text-caption">
            <thead>
              <tr className="text-micro text-slate uppercase border-b border-rule bg-canvas/40">
                <th className="py-2 px-3 font-semibold">Bureau / Cell</th>
                <th className="py-2 px-3 font-semibold text-center">Total</th>
                <th className="py-2 px-3 font-semibold text-center">Open</th>
                <th className="py-2 px-3 font-semibold text-right">Overdue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {stats?.bureauBreakdown.map((b) => (
                <tr key={b.bureau}>
                  <td className="py-2.5 px-3 font-semibold text-ink">{b.bureau}</td>
                  <td className="py-2.5 px-3 text-center tabular-nums text-ink">{b.total}</td>
                  <td className="py-2.5 px-3 text-center tabular-nums text-ink font-medium">{b.open}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <span className={b.overdue > 0 ? 'text-brick font-semibold' : 'text-slate'}>
                      {b.overdue}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Case Aging Distribution */}
        <div className="bg-paper border border-rule rounded p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-rule pb-2.5">
            <Clock className="w-4 h-4 text-teal" />
            <h3 className="font-semibold text-subhead text-ink">Case Aging Distribution</h3>
          </div>

          <div className="space-y-3 text-caption pt-2">
            <div>
              <div className="flex justify-between text-micro text-slate mb-1">
                <span>Under 15 Days (Fresh filings)</span>
                <span className="font-mono text-ink font-semibold">{stats?.agingDistribution.under15Days} cases</span>
              </div>
              <div className="w-full h-3 rounded bg-canvas overflow-hidden border border-rule">
                <div
                  className="h-full bg-teal"
                  style={{ width: `${Math.min(100, (stats?.agingDistribution.under15Days || 0) * 20)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-micro text-slate mb-1">
                <span>15 to 30 Days (Ongoing investigation)</span>
                <span className="font-mono text-ink font-semibold">{stats?.agingDistribution.days15To30} cases</span>
              </div>
              <div className="w-full h-3 rounded bg-canvas overflow-hidden border border-rule">
                <div
                  className="h-full bg-moss"
                  style={{ width: `${Math.min(100, (stats?.agingDistribution.days15To30 || 0) * 20)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-micro text-slate mb-1">
                <span>31 to 60 Days (Approaching statutory deadline)</span>
                <span className="font-mono text-amber-text font-semibold">{stats?.agingDistribution.days31To60} cases</span>
              </div>
              <div className="w-full h-3 rounded bg-canvas overflow-hidden border border-rule">
                <div
                  className="h-full bg-amber"
                  style={{ width: `${Math.min(100, (stats?.agingDistribution.days31To60 || 0) * 20)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-micro text-slate mb-1">
                <span>Over 60 Days (Overdue / Escalation required)</span>
                <span className="font-mono text-brick-text font-semibold">{stats?.agingDistribution.over60Days} cases</span>
              </div>
              <div className="w-full h-3 rounded bg-canvas overflow-hidden border border-rule">
                <div
                  className="h-full bg-brick"
                  style={{ width: `${Math.min(100, (stats?.agingDistribution.over60Days || 0) * 20)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
