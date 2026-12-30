# Requirements — HireSense AI

## Product and routes
HireSense AI is an explainable recruitment product with a landing page (`/`), role-aware sign-in/demo onboarding (`/signin`), recruiter dashboard (`/dashboard`), student workspace (`/student`), and candidate profile (`/candidate/:id`). The homepage must link visibly to sign-in. Users choose whether they are hiring or looking for openings; hiring onboarding asks for name, email, and company/team, while student onboarding asks for name, email, school, and optional program.

## Workspaces
The recruiter workspace supports candidate search, skill/role/status filtering, shortlist toggles, application status changes, role selection, candidate comparison, sorting, pagination, local role creation, and resume review. Replace Pipeline and Insights navigation with Messages and Profile. The student workspace includes Jobs, Applied for, Messages, and Profile. It presents sample opportunities, local session application tracking, and session-only profile details.

All visible controls must complete a meaningful interaction or navigate to a real destination. Server-dependent features that do not exist must be described as demo-only, not represented as live services. No employer receives student applications; messages are local demo messages.

## Resume review and trust
Resume Review accepts PDF, DOCX, and TXT; validates size/type, extracts readable text locally in the browser, and provides a heuristic role-aware score, category breakdown, keyword coverage, strengths, gaps, and practical improvements. Users can download a text summary and reset the review. This score is not an employer ATS result, hiring recommendation, or guarantee. Missing terms must be qualified as suggestions to verify; never invent qualifications or achievements. Recruiters make all decisions and sensitive demographic information is excluded.

## Privacy and constraints
The app has no authentication backend, server, database, or persistent records. The onboarding page is a demo entry flow and must not imply password creation or secure account sign-in. Profile/onboarding details use session storage in the current browser tab; resume files are analyzed locally and not uploaded or retained after reset/tab close. Clearly label sample listings, candidate data, messages, and application tracking as illustrative. Keep responsive/mobile and reduced-motion behavior, and retain the landing page’s 3D scroll depth.
