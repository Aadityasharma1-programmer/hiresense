# HireSense AI

**Great people. Clearer signals.**

HireSense AI is an explainable recruitment and job-seeker workspace web application. It pairs an editorial landing page with a recruiter screening dashboard, evidence-backed candidate profiles, local browser-based resume review, and a Wellfound-style job-seeker workspace.

> **Demo & Privacy Note:** The interactive workspace runs as a static frontend using `sessionStorage` in your browser tab. There is no authentication backend, database persistence, or external file upload—resume files and profile photos stay local to your browser.

---

## Key Features

### 1. Editorial Landing Page (`/`)
- Three-chapter scroll-depth storytelling with CSS perspective transforms and pointer parallax.
- Accessible motion controls supporting `prefers-reduced-motion`, `?reducedMotion=1`, `?screenshot=1`, and deterministic `?p=0..1` scroll positions.

### 2. Role-Aware Demo Onboarding (`/signin`)
- Choose between **Hiring** (`name`, `email`, `company/team`) and **Looking for openings** (`name`, `email`, `school`, `optional program`).
- Stores a session-only demo profile in `sessionStorage` without passwords or server accounts.

### 3. Recruiter Workspace (`/dashboard`)
- **Candidate Screening Table:** Search (`⌘K` / `Ctrl+K`), filter by role/status/tab (`All candidates`, `Shortlisted`, `Needs review`), sort by fit score/name/experience, paginate, and compare selected candidates side-by-side.
- **Role Management:** Filter candidates by open role or create new job openings locally (which also appear in Resume Review).
- **Recruiter Messages (`/dashboard/messages`):** Demo inbox with conversation search, candidate threads, and `?candidate=<id>` deep-linking.
- **Recruiter Profile (`/dashboard/profile`):** Session profile view with quick access to onboarding, Workspace Settings (including demo data reset), Help Center, and Plans info.

### 4. Candidate Evidence Profile (`/candidate/:id`)
- Dynamic fit-score breakdown across 5 job-related criteria, extracted resume evidence quotes, strengths, matched skills, and verification gaps with interview question prompts.
- Status updates, shortlist toggles, and private recruiter notes stay synced with the Dashboard via `sessionStorage`.

### 5. Local Resume Review (`ResumeReview`)
- Accepts **PDF**, **DOCX**, and **TXT** files (up to 10 MB) via drag-and-drop or file picker.
- Extracts text locally in the browser (`pdfjs-dist` and `mammoth`) and generates a heuristic, role-aware score, category breakdown, keyword coverage, strengths, and suggested improvements.
- Includes an **Extracted text** viewer and `.txt` summary download.

### 6. Job Seeker Workspace (`/student`)
- **Jobs & Applied for:** Browse sample openings, search by role or skill, track applications locally, and click **Chat** on any job card to message that company's HR team.
- **Messages:** Multi-thread HR inbox supporting company/role conversations created from job listings.
- **Editable Profile:** Wellfound-style profile with local photo upload (up to 2 MB), headline, location, about/bio, work experience builder (add/edit/remove roles), education, skills tags, and Portfolio/GitHub/LinkedIn links.

---

## Tech Stack

- **Frontend Framework:** React 19, TypeScript, Vite 8
- **Routing:** Wouter
- **Styling & UI:** Custom editorial CSS + Tailwind CSS v4, Lucide React icons, Radix UI primitives, Sonner
- **Client Document Parsing:** `pdfjs-dist` (PDF), `mammoth` (DOCX), browser `FileReader` (images/text)
- **Testing & Quality:** Vitest 4, TypeScript (`tsc --noEmit`), Prettier
- **Package Manager:** pnpm (`10.18.0` via Corepack)
- **Backend / Starter Scaffold:** Express, tRPC, Drizzle ORM (`mysql2`) in `server/` and `drizzle/` (inherited from the starter template; not required to run the static frontend)

---

## Project Structure

```text
hiresense/
├── client/
│   ├── index.html                  # App HTML entry
│   ├── public/                     # Static public assets & route metadata
│   └── src/
│       ├── App.tsx                 # Wouter route definitions
│       ├── data.ts                 # Illustrative roles & candidate seed data
│       ├── index.css               # Global styles, editorial layout & responsive rules
│       ├── main.tsx                # React 19 mount entry
│       ├── components/
│       │   ├── RecruiterSidebar.tsx # Shared recruiter navigation sidebar
│       │   ├── ResumeReview.tsx    # Local PDF/DOCX/TXT resume analyzer modal
│       │   └── ui/                 # Reusable UI primitives
│       ├── lib/
│       │   ├── demoSession.ts      # sessionStorage state helpers (profiles, roles, chats, notes)
│       │   ├── recruiterMessages.ts # Recruiter inbox helpers & seed conversations
│       │   ├── resumeAnalyzer.ts   # Heuristic role-aware resume scoring engine
│       │   └── *.test.ts           # Client unit tests
│       └── pages/
│           ├── Home.tsx            # Editorial landing page with 3D scroll depth
│           ├── SignIn.tsx          # Role-aware demo onboarding
│           ├── Dashboard.tsx       # Recruiter dashboard, messages & profile views
│           ├── RecruiterMessages.tsx # Recruiter demo inbox component
│           ├── Candidate.tsx       # Candidate evidence & scorecard profile
│           ├── StudentWorkspace.tsx # Job seeker jobs, HR chat & editable profile
│           └── NotFound.tsx        # 404 fallback page
├── server/                         # Starter Express/tRPC/OAuth scaffold & tests
├── shared/                         # Shared constants, types & error helpers
├── drizzle/                        # Starter Drizzle schema & migrations
├── vite.config.ts                  # Vite & plugin configuration
├── vitest.config.ts                # Vitest configuration
├── tsconfig.json                   # TypeScript configuration
└── package.json                    # Scripts and dependencies
```

---

## Getting Started

### Prerequisites
- **Node.js** (v20+ recommended; tested on v24.14.1)
- **pnpm** (or `corepack pnpm`)

### 1. Install dependencies
```bash
corepack pnpm install
```

### 2. Run the development server
On **Windows PowerShell**:
```powershell
corepack pnpm exec vite --port 3000
```
On **macOS / Linux**:
```bash
pnpm exec vite --port 3000
```
Open **http://localhost:3000** in your browser.

### 3. Build & preview production bundle
```bash
corepack pnpm build:static
corepack pnpm exec vite preview --port 3000
```

### 4. Typecheck & run tests
```bash
corepack pnpm check
corepack pnpm test
```

---

## Routes Overview

| Route | Description |
| --- | --- |
| `/` | Landing page with 3-chapter scroll depth |
| `/signin` | Role-aware onboarding (Hiring vs. Job Seeker) |
| `/dashboard` | Recruiter dashboard, role filter, compare & resume review |
| `/dashboard/messages` | Recruiter demo inbox |
| `/dashboard/profile` | Recruiter session profile |
| `/candidate/:id` | Candidate evidence profile & scorecard |
| `/student` | Job seeker workspace (Jobs, Applied for, Messages, Profile) |
