# CaseLink AI

**Cross-Bureau Complaint Case Monitoring & Pre-Action Conflict Prevention Platform**  
*SIH Problem Statement 26264 — All India Council for Technical Education (AICTE)*

---

## 1. Overview

CaseLink AI consolidates institution-related grievance and complaint cases across AICTE Bureaus and Cells (Approval Bureau, Grievance Cell, Policy & Academic Bureau), suggests related cases with explainable feature evidence, and prevents conflicting or duplicate regulatory actions **before** an officer dispatches a notice or document demand.

### Key Capabilities
- **Institution 360° Profile:** Unified multi-bureau complaint timeline and regulatory history.
- **Explainable Relationship Engine:** Feature-weighted case matching (lexical BM25, tag overlap, time decay).
- **Pre-Action Conflict Checker:** Action compatibility matrix warning of duplicates and contradictions.
- **Cross-Bureau Coordination Tasks:** Shared milestones, owner assignment, and joint action resolution.
- **Cryptographic Audit Chain:** Tamper-evident SHA-256 hash chaining of all decisions and overrides.

---

## 2. Local Setup Guide (Windows, macOS, Linux)

This application runs **entirely on your local machine** with zero cloud dependencies or external services.

### Prerequisites
- **Node.js**: LTS version (v18.x, v20.x, or v22.x). Verify with `node -v`.
- **npm**: v9+ (packaged with Node.js). Verify with `npm -v`.

### Installation Steps

1. **Install all workspace dependencies:**
   ```bash
   npm install
   ```

2. **Initialize local database storage:**
   ```bash
   npm run db:start
   ```
   *(Safe to run multiple times; creates `./data` storage directory and collections).*

3. **Seed deterministic synthetic data (institutions, cases, conflicts):**
   ```bash
   npm run seed
   ```

4. **Start the full stack (API + Web UI together):**
   ```bash
   npm run dev
   ```
   - **Frontend App:** [http://localhost:5173](http://localhost:5173)
   - **Backend API:** [http://localhost:4000](http://localhost:4000)
   - **Health Endpoint:** [http://localhost:4000/api/health](http://localhost:4000/api/health)

5. **Run test verification:**
   ```bash
   npm run verify
   ```

---

## 3. Demo Accounts & Credentials

| Role | Bureau / Scope | Email | Password | Access Level |
|---|---|---|---|---|
| **Director** | Approval Bureau (HQ) | `director.approval@aicte.gov.in` | `CaseLink2026!` | Full Approval + Cross-Bureau Overview |
| **Grievance Officer** | Grievance Cell | `officer.grievance@aicte.gov.in` | `CaseLink2026!` | Grievance intake, Notices, Coordination |
| **Regional Officer** | Western Regional Office | `ro.western@aicte.gov.in` | `CaseLink2026!` | Regional institution scope |
| **Auditor / Vigilance** | Vigilance Cell | `vigilance@aicte.gov.in` | `CaseLink2026!` | Read-only audit chain verification |

---

## 4. Troubleshooting

- **Port 4000 or 5173 already in use:**
  - On Windows: Run `netstat -ano | findstr :4000` and `taskkill /F /PID <pid>`
  - On macOS/Linux: Run `lsof -i :4000` and `kill -9 <pid>`
  - Or edit `PORT` in `.env` and `web/vite.config.ts`.
- **Permission errors on `./data` directory:**
  - Ensure the user running the command has write permissions to the project directory.

---

## 5. Design Plan & Architecture Documentation
- Aesthetic Plan & Color Tokens: [`docs/design-plan.md`](./docs/design-plan.md)
- Frontend-to-Backend Wiring Matrix: [`docs/wiring-matrix.md`](./docs/wiring-matrix.md)
