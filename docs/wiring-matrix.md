# CaseLink AI — Frontend-to-Backend Wiring Matrix

Every user-facing action, state change, and data display must be mapped across all layers and provably verified by a test. No milestone is considered complete while any corresponding row is blank.

| UI Element | Hook | HTTP Route | Controller / Router | Database Write | Audit Event | Real-time Event | Test Proving It | Milestone |
|---|---|---|---|---|---|---|---|---|
| **API Health Status Chip** (`Header.tsx`) | `useHealth()` | `GET /api/health` | `health.router.ts` | None (reads db status) | N/A | Socket status poll | `server/tests/health.test.ts` | **M0** |
| **System Telemetry Panel** (`DashboardPage.tsx`) | `useHealth()` | `GET /api/health` | `health.router.ts` | None (reads collection counts) | N/A | Refetch on click / 10s interval | `server/tests/health.test.ts` | **M0** |
| **Worklist Empty State** (`DashboardPage.tsx`) | `useHealth()` | `GET /api/health` | `health.router.ts` | None | N/A | None | Playwright e2e shell check | **M0** |

---

*Matrix maintained per milestone. Rows added for M1–M8 as each vertical slice is constructed.*
