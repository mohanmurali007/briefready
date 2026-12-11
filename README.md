# BriefReady Frontend (React + Vite + Tailwind CSS)

Turn vague client project requests into clear, traceable briefs, deliverables checklists, and prioritized clarification questions.

## Implemented Freelancer & Client Workflow

1. **Step 1 – Role Selection** (`RoleSelectionPage`): Choose **I am a Freelancer** or **I am a Client/User**.
2. **Step 2 – Freelancer Dashboard** (`DashboardPage`): Welcome banner, New Project CTA, KPI summary (Total, Completed, Needing Clarification), and Recent Projects.
3. **Step 3 – Create New Project** (`CreateProjectPage`): Project name, optional client name, project category, optional description, and Continue.
4. **Step 4 – Enter Client Request** (`EnterRequestPage`): Large textarea with 4,000-character limit counter, sample request quick-fill pills, explicit privacy notice, and **Analyse** button. Original request text is preserved immutably.
5. **Step 5 – Analysis Results** (`AnalysisResultsTab`): Side-by-side layout displaying the unchanged original request (with clickable green/amber inline highlights) beside Confirmed, Unclear, and Missing findings. Freelancers can edit labels, add manual findings, or dismiss items.
6. **Step 6 – Project Brief** (`ProjectBriefTab`): Six structured sections built strictly from confirmed findings, with unconfirmed slots showing `"To be confirmed"`. Editable, saveable, copyable, and downloadable as `.md`.
7. **Step 7 – Deliverables Checklist** (`DeliverablesTab`): Separated into Confirmed Deliverables, Items to Be Confirmed, and Missing Deliverables with inline editing, completion checkboxes, custom add, and one-click copy.
8. **Step 8 – Client Clarification Questions** (`QuestionsTab`): Prioritized questions (High / Medium / Standard) with inline editing, up/down reordering, removal, selection checkboxes, custom question addition, and formatted copy-to-clipboard.
9. **Step 9 – Client Answers & Re-analysis** (`ReanalysisTab`): Paste a client's reply or enter per-question answers and click **Submit Answers** to re-analyze while preserving the original request, updating findings/brief/checklist/questions and recording round history.
10. **Step 10 – My Projects** (`MyProjectsPage`): Search, status filters, sorting, View Project, Edit / Reopen Project, and safe Delete confirmation.

## Running Locally (Windows)

Double-click [`start-briefready.bat`](./start-briefready.bat) to automatically install dependencies (if needed), start the local server, and open BriefReady in your browser.

Or run manually from PowerShell / Terminal inside `briefready/`:

```powershell
# Use npm.cmd in Windows PowerShell if npm.ps1 execution policy is restricted:
npm.cmd install
npm.cmd run dev
```

## Sharing via GitHub or ZIP (Without Missing Files)

- Commit/share everything in `briefready/` **except** `node_modules/` and `dist/` (already excluded in `.gitignore`).
- Always include `package.json`, `package-lock.json`, `vite.config.js`, `index.html`, and `src/`.
- The receiving teammate only needs Node.js LTS installed, then runs `npm install` (or double-clicks `start-briefready.bat`).

## Running Tests & Production Build

```powershell
npm.cmd test
npm.cmd run build
```

## Connecting Backend APIs (Supabase Edge Functions + Gemini)

See [`API_CONTRACT.md`](./API_CONTRACT.md) or click **Local Engine Ready / Live API Connected** in the top navigation bar to configure `VITE_SUPABASE_URL` / `VITE_API_BASE_URL` at runtime.
