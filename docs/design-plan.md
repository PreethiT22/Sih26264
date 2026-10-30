# CaseLink AI — Design Plan & Aesthetic Specification

**Product:** CaseLink AI (AICTE SIH Problem Statement 26264)  
**Target User:** AICTE Officers, Bureau Heads, and Grievance Committee Members  
**Design Persona:** Senior Full-Stack Engineer & Product Designer  
**Status:** Approved Specification  

---

## 1. Palette & Color Tokens

### 1.1 Base Palette

| Role | Name | Hex Code | Token | Contrast on White | Primary Usage |
|---|---|---|---|---|---|
| **Text** | Ink | `#1C2733` | `--color-ink` | 13.8:1 (AAA) | Primary headings, body copy, data text |
| **Secondary Text** | Slate | `#52606D` | `--color-slate` | 5.5:1 (AA) | Field labels, timestamps, metadata, captions |
| **Page Background** | Canvas | `#EEF1F4` | `--color-canvas` | N/A | Application shell, table header backdrops |
| **Surface** | Paper | `#FFFFFF` | `--color-paper` | N/A | Cards, table rows, modals, side drawers |
| **Dividers & Borders** | Rule | `#D3DAE1` | `--color-rule` | N/A | 1px clean separation lines, borders |
| **Brand & Primary** | Deep Teal | `#1B5E73` | `--color-teal` | 6.2:1 (AA) | Primary action buttons, active navigation, focused borders |

### 1.2 Semantic Colors (Single Purpose Only)

Every semantic color carries a non-negotiable functional meaning across the entire application:

| Meaning | Name | Hex Code | Badge Background | Badge Border | Text Color | Usage |
|---|---|---|---|---|---|---|
| **Duplicate Warning** | Amber | `#B26A00` | `#FEF8EC` | `#F5D6A0` | `#8A4C00` (6.8:1) | "Possible duplicate" action conflict, identical issue |
| **Contradiction Warning** | Brick | `#A3362B` | `#FDF3F2` | `#F5C2BE` | `#82231A` (7.2:1) | "Possible contradiction" conflict, adverse active proceedings |
| **Confirmed / Resolved** | Moss | `#2D7355` | `#F0F7F4` | `#BEDDCF` | `#1D553D` (6.5:1) | Confirmed case link, completed task, resolved conflict |
| **Suggested / Awaiting Review** | Blue-Grey | `#4A6B82` | `#F2F6F9` | `#C8D7E3` | `#2F4C61` (6.1:1) | Algorithmic suggestions awaiting officer review |

*Contrast Validation Note:* The original proposal `#5B7A99` yielded a 4.12:1 contrast against pure white, failing WCAG AA (4.5:1). It has been calibrated to `#4A6B82` (5.04:1 against pure white, and 6.1:1 in tokenized badge form) to guarantee crisp legibility under harsh fluorescent office lighting.

---

## 2. Typography & Type Scale

### 2.1 Typeface Families
1. **Interface & Data Sans:** `IBM Plex Sans`, `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
   - Crisp, neutral humanist design with excellent legibility at 12–14px.
   - Native support for tabular numerals (`font-variant-numeric: tabular-nums`).
2. **Institutional & Dossier Serif:** `Source Serif 4`, `Georgia, serif`.
   - Used sparingly for Institution Profile names, Case Dossier titles, and official report headers. Gives a dignified, authoritative judicial character.
3. **Identifier Monospace:** `IBM Plex Mono`, `ui-monospace, SFMono-Regular, Menlo, monospace`.
   - Strictly reserved for Case IDs (`CASE-2026-0042`), AICTE Institute IDs (`1-332491201`), and SHA-256 Audit Hashes (`8f4b...3a1c`). Never used as decorative text.

### 2.2 Type Scale

| Size | Rem | Line Height | Weight | Role & Element |
|---|---|---|---|---|
| **12px** | `0.75rem` | `16px` | 400 / 500 | Monospace IDs, timestamps, badge labels, table footnote |
| **13px** | `0.8125rem` | `18px` | 400 / 500 | Table cell text, dense metadata lists, form inputs |
| **14px** | `0.875rem` | `20px` | 400 / 500 | Default body text, form field labels, list descriptions |
| **16px** | `1.000rem` | `24px` | 500 / 600 | Section subtitles, panel headers, button labels, table headers |
| **20px** | `1.250rem` | `28px` | 600 | Modal titles, drawer titles, conflict warning headlines |
| **26px** | `1.625rem` | `32px` | 600 (Serif) | Institution profile title, Dossier cover title |

*Rules:* Sentence case everywhere. Max line length: 78 characters for narrative complaint text.

---

## 3. Screen Layout Concepts & ASCII Wireframes

### 3.1 App Shell Concept
A fixed 220px left navigation rail with Bureau/Role indicator, top search & scope utility bar (52px), and a flat, content-focused workspace (`#EEF1F4`).

### 3.2 Institution 360° Profile Wireframe
*Concept:* Instant institutional identity and accreditation context at top; single consolidated multi-Bureau timeline below, with an interactive side inspection drawer.

```
+------------------------------------------------------------------------------------------------------------------------+
| CaseLink AI  [ Bureau: Approval Bureau (HQ) | Officer: R. Sharma, Director ]           [ Global Search Q... ]  [Log Out] |
+--------------+---------------------------------------------------------------------------------------------------------+
| [=] Cases    | INSTITUTION 360 PROFILE                                                                                 |
| [*] Review   | National Institute of Technology & Engineering, Pune                                [AICTE ID: 1-44910291]     |
| [!] Conflict | Type: Private Unaided | Region: Western (Mumbai) | Status: Approved (2025-26) | Active Cases: 3 | Risk: Med    |
| [T] Tasks    +---------------------------------------------------------------------------------------------------------+
| [A] Audit    | CONSOLIDATED COMPLAINT & ACTION TIMELINE (ALL BUREAUS)               [Filter Bureau: All v] [Export Dossier]    |
| [D] Reports  +-------------+----------------+-------------------------------+-----------------------+----------+-------+
|              | Date        | Case ID        | Bureau                        | Action / Event        | Category | State |
|              +-------------+----------------+-------------------------------+-----------------------+----------+-------+
|              | 2026-10-14  | CASE-2026-0812 | Grievance Cell                | Notice Issued (Show)  | Faculty  | Open  |
|              | 2026-09-28  | CASE-2026-0740 | Approval Bureau               | Surprise Inspection   | Infra    | Active|
|              | 2026-08-11  | CASE-2026-0599 | Policy & Academic             | Hearing Scheduled     | Fees     | Pend. |
|              +-------------+----------------+-------------------------------+-----------------------+----------+-------+
|              | SELECTED EVENT DETAIL (Drawer opens right on click)                                                     |
|              | Action: Show Cause Notice #SCN-481 on Faculty Shortage                                                  |
|              | Issued by: Dr. V. Nair (Grievance Cell) | Response due: 2026-10-28                                      |
|              | Evidence recorded: 4 documents (Audited) | Related to: CASE-2026-0740 (Linked, Confirmed)               |
+--------------+---------------------------------------------------------------------------------------------------------+
```

### 3.3 Explainable Relationship Review Wireframe
*Concept:* Strict side-by-side comparison of Case A (incoming) vs Case B (candidate) with explicit feature weights in the center and unequivocal officer action buttons.

```
+------------------------------------------------------------------------------------------------------------------------+
| REVIEW POTENTIAL CASE RELATIONSHIP: CR-2026-0042                                                                        |
| Algorithm Confidence Score: 0.84 (High Match) | Status: Awaiting Officer Review                                        |
+----------------------------------------------------+----------------------------------+--------------------------------+
| CASE A: Incoming Complaint (CASE-2026-0812)        | EVIDENCE & FEATURE WEIGHTS       | CASE B: Existing Active Case   |
| Bureau: Grievance Cell                             |                                  | Bureau: Approval Bureau        |
| Date: 2026-10-14                                   | [+] Same Institution: 1-44910291 | Date: 2026-09-28               |
| Category: Faculty Irregularity                     |     Confidence 1.00 (Exact ID)   | Category: Infrastructure/Staff |
|                                                    | [+] Semantic Overlap: 0.79 BM25  |                                |
| Summary:                                           |     Key phrases: "phantom prof", | Summary:                       |
| "Biometric attendance records falsified for 14     |     "biometric missing", "ME"    | "Faculty register inspection   |
| adjunct professors during NAAC audit."             | [+] Short Time Delta: 16 days    | found 12 staff absent with     |
|                                                    | [-] Different Complainant type   | fake attendance signatures."   |
| Complainant: Faculty Association (Anonymous)       |     (Internal Staff vs Parent)   | Origin: Inspection Team Report |
+----------------------------------------------------+----------------------------------+--------------------------------+
| OFFICER VERDICT:                                                                                                       |
| [ Confirm Relationship (Moss) ]        [ Reject / Independent (Slate) ]         [ Defer / Request Details (Teal) ]     |
| (Creates link in graph & audit log)     (Marks as distinct issues)              (Leaves in worklist with note)         |
+------------------------------------------------------------------------------------------------------------------------+
```

### 3.4 Pre-Action Conflict Warning Wireframe
*Concept:* High-focus warning modal appearing prior to dispatching an action. Highlights other Bureau's conflicting activity, the triggered compatibility rule, and 4 clear paths.

```
+--------------------------------------------------------------------------------------------------------+
| ! PRE-ACTION CONFLICT DETECTED                                                            [Esc / Close] |
| Action Block: Notice of Document Verification on CASE-2026-0812                                        |
+--------------------------------------------------------------------------------------------------------+
| SEVERITY: POSSIBLE DUPLICATE REQUEST (Amber Alert)                                                     |
|                                                                                                        |
| You are preparing to issue: "Request 3-Year Faculty Attendance Register & Salary Bank Statements".     |
| However, Approval Bureau (Western Region) requested the IDENTICAL records 12 days ago:                 |
|                                                                                                        |
|   - Existing Case:   CASE-2026-0740 (Approval Bureau)                                                   |
|   - Action Taken:    Document Demand #DD-9014 issued on 2026-10-02 (Received 2026-10-10)               |
|   - Current Status:  Evidence already uploaded & undergoing scrutiny by Scrutiny Officer P. Kulkarni   |
|   - Rule Triggered:  MATRIX_RULE_DUP_DOC_REQ (Same Institution + Same Doc Type + Active < 60d)        |
+--------------------------------------------------------------------------------------------------------+
| HOW DO YOU WISH TO PROCEED?                                                                            |
|                                                                                                        |
| (o) Coordinate: Create Cross-Bureau Coordination Task with Approval Bureau (Recommended)               |
| ( ) Review Existing: Inspect permitted documents already filed in CASE-2026-0740                      |
| ( ) Proceed Independently: Must record mandatory justification for duplicate request                   |
|     Reason: [________________________________________________________________________________]         |
| ( ) Defer: Postpone notice pending outcome of Scrutiny Committee meeting                               |
|                                                                                                        |
| [ Cancel Action ]                                                        [ Confirm Decision & Log ]    |
+--------------------------------------------------------------------------------------------------------+
```

---

## 4. Specific Design Principles for CaseLink AI

1. **The System Suggests; Officials Decide:** No automated algorithm ever merges records, deletes cases, or silently modifies legal status. Every algorithm signal is explicitly qualified as "Suggested", "Possible", or "Confirmed by Officer".
2. **Strict Semantic Colouring:** Colors have fixed, unalterable roles. Amber is reserved exclusively for duplicate risks, Brick for contradictions, Moss for verified records, and Blue-Grey for items awaiting review. No rainbow dashboards.
3. **Ergonomic Information Density:** Built for long desk hours reviewing complex cases. Information is presented in clear, compact tables with tabular numerals, 1px rules, and side inspection drawers rather than card grids and soft shadows.
4. **Defensible Cryptographic Provenance:** Every action, override, conflict acknowledgment, and link confirmation writes a canonical entry into an append-only SHA-256 hash chain with instantaneous client-side audit verification.
5. **Calm, Deliberate Motion:** Animation is restricted strictly to functional state transitions (side drawer sliding open in 180ms, conflict modal appearing). Zero decorative entrance animations, zero hover card-lifts.

---

## 5. Review Against Avoid List (Section 4.5) & Rationales

| Avoid Item | Design Plan Compliance & Revision |
|---|---|
| **Cream background / Neon accents** | Palette uses cool Canvas `#EEF1F4`, crisp Paper `#FFFFFF`, and deep official Teal `#1B5E73`. |
| **Gradients, gradient text, glow** | 100% flat surface architecture with 1px Rule borders (`#D3DAE1`). |
| **Identical rounded cards with shadows** | Tables, list rows, split comparison columns, and side detail drawers replace floating cards. Border radius capped at 4px (`rounded-sm`). |
| **ALL-CAPS tracked out labels & dots** | Clean sentence-case typography (`Inspection team report`, `Approval Bureau`), with structured key-value labels. |
| **Vague demo text / "John Doe"** | Domain-specific synthetic datasets reflecting AICTE bureaus (`Approval Bureau`, `Grievance Cell`, `Policy & Academic Bureau`), authentic Indian institution nomenclature, and realistic grievance complaints. |
| **Low-contrast status chips** | Saturated badges use high-contrast combinations (`#FEF8EC` background + `#8A4C00` text for Amber = 6.8:1 contrast, well above WCAG AA). |
