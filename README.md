# BriefReady — Frontend Application

Turn vague client project requests into clear, traceable project briefs, deliverables checklists, and prioritized clarification questions.

This repository contains the complete **React + Vite + Tailwind CSS** frontend covering the Freelancer workflow (Steps 1–10), the Client Guided Intake flow, automated tests, and an offline-capable discovery engine ready to connect to Supabase Edge Functions + Gemini API.

---

## Quick Start on a Brand-New Computer

Follow these steps in order so every file and dependency installs cleanly with zero missing packages.

### Step 1: Install Required Tools

You only need **two** tools installed on the new computer:

1. **Node.js (LTS — v20 or newer recommended)**
   - **Download:** [https://nodejs.org/](https://nodejs.org/) (choose the **LTS** installer and keep default settings, including *"Add to PATH"*).
   - **Or via Windows Terminal (`winget`):**
     ```powershell
     winget install OpenJS.NodeJS.LTS --source winget --accept-source-agreements --accept-package-agreements
     ```
2. **Git**
   - **Download:** [https://git-scm.com/downloads](https://git-scm.com/downloads)
   - **Or via Windows Terminal (`winget` — no admin prompt needed with MinGit):**
     ```powershell
     winget install Git.MinGit --source winget --accept-source-agreements --accept-package-agreements
     ```
   - *(macOS users: run `brew install node git` or install Xcode Command Line Tools + Node.js LTS.)*

> **Important:** After installing Git or Node.js, **close and reopen** your terminal / PowerShell window so Windows loads the updated `PATH`.

Verify both are installed:
```bash
git --version
node -v
npm -v
```
*(If Windows PowerShell blocks `npm`, use `npm.cmd -v` — see Troubleshooting below.)*

---

### Step 2: Download (Clone) the Repository

Open a terminal in the folder where you want the project saved and run:

```bash
git clone https://github.com/mohanmurali007/briefready.git
cd briefready
```

*(Alternative without Git: On GitHub, click **Code → Download ZIP**, extract the ZIP folder, and open a terminal inside the extracted `briefready` folder.)*

---

### Step 3: Install All Project Dependencies

Inside the `briefready` folder, install all packages listed in `package.json` and `package-lock.json`:

- **Command Prompt / macOS / Linux / Git Bash:**
  ```bash
  npm install
  ```
- **Windows PowerShell (recommended if `.ps1` scripts are restricted):**
  ```powershell
  npm.cmd install
  ```

This recreates the `node_modules/` folder automatically with the exact locked versions of React, Vite, Tailwind CSS, Lucide Icons, and Vitest.

---

### Step 4: Run BriefReady Locally

**Option A — One-Click Launcher (Windows only):**
Double-click [`start-briefready.bat`](./start-briefready.bat) in File Explorer.
It automatically detects Node.js (or `fnm`), installs `node_modules` if missing, starts the dev server, and opens BriefReady in your browser.

**Option B — From Terminal:**
```bash
npm run dev
```
*(Or `npm.cmd run dev` in Windows PowerShell.)*

Then open the URL shown in the terminal (usually `http://localhost:5173/`).

---

## Testing & Production Build

Run the automated test suite (Vitest + React Testing Library):
```bash
npm test
# or in Windows PowerShell:
npm.cmd test
```

Create an optimized production build (outputs to `dist/`):
```bash
npm run build
# or in Windows PowerShell:
npm.cmd run build
```

Preview the production build locally:
```bash
npm run preview
```

---

## Connecting the Backend API (Optional)

BriefReady works out of the box using its built-in rule-based & discovery engine (`src/services/analyzerEngine.js`), storing projects locally in `localStorage`.

When connecting to the team's **Supabase Edge Functions + Gemini API**:
1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (or `VITE_API_BASE_URL`), **or** click **Local Engine Ready** in the top navigation bar inside the running app to enter endpoint credentials at runtime.
3. Full request/response schemas are documented in [`API_CONTRACT.md`](./API_CONTRACT.md).

---

## Implemented Workflow (Steps 1–10)

| Step | Screen / Feature | File |
| --- | --- | --- |
| 1 | Role Selection (`I am a Freelancer` / `I am a Client/User`) | [`src/pages/RoleSelectionPage.jsx`](./src/pages/RoleSelectionPage.jsx) |
| 2 | Freelancer Dashboard (KPIs, New Project, Recent Projects) | [`src/pages/DashboardPage.jsx`](./src/pages/DashboardPage.jsx) |
| 3 | Create New Project Form | [`src/pages/CreateProjectPage.jsx`](./src/pages/CreateProjectPage.jsx) |
| 4 | Enter Client Request (4,000 char limit, privacy note, immutable text) | [`src/pages/EnterRequestPage.jsx`](./src/pages/EnterRequestPage.jsx) |
| 5 | Analysis Results (Original text + Confirmed / Unclear / Missing + click-to-highlight) | [`src/components/workspace/AnalysisResultsTab.jsx`](./src/components/workspace/AnalysisResultsTab.jsx) |
| 6 | Project Brief (Confirmed facts only, `"To be confirmed"` slots, Edit/Save/Copy/Export) | [`src/components/workspace/ProjectBriefTab.jsx`](./src/components/workspace/ProjectBriefTab.jsx) |
| 7 | Deliverables Checklist (Confirmed / To Be Confirmed / Missing, Edit & Copy) | [`src/components/workspace/DeliverablesTab.jsx`](./src/components/workspace/DeliverablesTab.jsx) |
| 8 | Client Clarification Questions (Edit, Reorder, Remove, Select, Copy Selected) | [`src/components/workspace/QuestionsTab.jsx`](./src/components/workspace/QuestionsTab.jsx) |
| 9 | Client Answers & Re-analysis (Updates findings/brief while keeping original unchanged) | [`src/components/workspace/ReanalysisTab.jsx`](./src/components/workspace/ReanalysisTab.jsx) |
| 10 | My Projects (Search, Filter, Sort, View, Edit/Reopen, Delete) | [`src/pages/MyProjectsPage.jsx`](./src/pages/MyProjectsPage.jsx) |
| Bonus | Client Guided Intake (Plain-language cards + `"I'm not sure yet"`) | [`src/pages/ClientGuidedPage.jsx`](./src/pages/ClientGuidedPage.jsx) |

---

## Troubleshooting

| Problem | Cause & Fix |
| --- | --- |
| `'git' is not recognized` or `'node' is not recognized` | Git or Node.js wasn't installed yet, or the terminal was already open before installation. Install the tool from Step 1 and open a **brand-new** terminal window. |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Windows PowerShell blocks `.ps1` wrapper scripts by default. Simply use **`npm.cmd`** (`npm.cmd install`, `npm.cmd run dev`, `npm.cmd test`), or use Command Prompt (`cmd`) / Git Bash instead of PowerShell. |
| Port `5173` is already in use | Another process is using port 5173. Run `npm.cmd run dev -- --port 3000` to launch on port 3000 instead. |
| Want to restore the starter sample projects | Click **Local Engine Ready** in the top navigation bar → **Reset Sample Projects**. |

---

## Tech Stack

- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (icons)
- **Vitest** + **React Testing Library** (unit & workflow tests)
