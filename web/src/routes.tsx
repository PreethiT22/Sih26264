import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { InstitutionsPage } from './pages/InstitutionsPage.js';
import { CasesPage } from './pages/CasesPage.js';
import { CaseDetailPage } from './pages/CaseDetailPage.js';
import { RelationshipReviewPage } from './pages/RelationshipReviewPage.js';
import { RelationshipMapPage } from './pages/RelationshipMapPage.js';
import { CoordinationTasksPage } from './pages/CoordinationTasksPage.js';
import { EvidenceRegistryPage } from './pages/EvidenceRegistryPage.js';
import { AuditPage } from './pages/AuditPage.js';
import { ReportsPage } from './pages/ReportsPage.js';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="institutions" element={<InstitutionsPage />} />
        <Route path="cases" element={<CasesPage />} />
        <Route path="cases/:id" element={<CaseDetailPage />} />
        <Route path="review" element={<RelationshipReviewPage />} />
        <Route path="map" element={<RelationshipMapPage />} />
        <Route path="tasks" element={<CoordinationTasksPage />} />
        <Route path="evidence" element={<EvidenceRegistryPage />} />
        <Route path="audit" element={<AuditPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route
          path="*"
          element={
            <div className="p-8 text-center">
              <h2 className="text-title font-semibold text-ink font-serif">404 - Page Not Found</h2>
              <p className="text-slate text-body mt-1">The requested page does not exist.</p>
            </div>
          }
        />
      </Route>
    </Routes>
  );
};
