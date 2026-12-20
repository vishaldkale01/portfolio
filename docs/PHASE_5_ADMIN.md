# Phase 5 — Admin workspace

Phase 4 is deferred at the owner's request: the existing learning tracker and guest comments remain unchanged until a future ticket-oriented redesign.

## Scope
- `src/types/admin.ts`, `src/utils/adminNavigation.ts`: typed section IDs, visibility and fallback.
- `src/pages/AdminDashboard.tsx`: compact responsive navigation, page hierarchy, accessible active section, lazy learning panel with a path back to the dashboard.
- `src/pages/AdminLogin.tsx`: design tokens, keyboard-friendly login choices, autocomplete and OTP input semantics.
- `src/components/admin/{SkillsTab,ProjectsTab,ProjectTypesTab,ExperiencesTab,ContactsTab,PublicationFeedback}.tsx`: consistent surfaces, controls, status feedback, labels, loading/error/empty states and mobile wrapping.
- `src/components/{Settings,AdminSettings}.tsx`: consistent settings forms and correct API response discrimination; failed settings reads cannot silently save default data.
- `scripts/test-admin-navigation.mjs`: seven sections and both visibility controls.

No backend contract, D1 table, KV namespace, public snapshot format, authorization provider, routes, deployment workflow or learning source file has changed. Project types retain their existing in-memory-only behavior; there is no persistence API for these in the current frontend. The preview uses the existing production API, so testing is deliberately read-only.

## Regression checklist
- [x] Vite production build and GitHub Pages 404 copy.
- [x] ESLint (existing seven learning warnings only).
- [x] 12 automated tests (admin navigation, design system, public data, snapshot cache, API, Home, project presentation).
- [x] Authenticated preview: seven navigation destinations; skill edit/cancel; six project records; experience form; settings; existing learning workspace and return path.
- [x] Existing publication revision 34 reports Saved / Published in preview.
- [x] Theme switching; 360px iframe Skills and Projects panels show no horizontal document overflow.
- [ ] Full keyboard/assistive-technology and WCAG audit on all admin screens.
- [ ] Real create/update/delete, contact reply, credential changes and OTP submission in isolated staging; no live data mutations performed here.
- [ ] Re-run strict app TypeScript after the learning redesign: 23 pre-existing learning diagnostics remain (39 before this phase).
- [ ] Review and approve before merge; confirm Pages deploy afterwards and verify protected routes.

## Remaining phases
Phase 6: Contact + simulated chat demo. Phase 7: final optimization and accessibility. Learning tracker modernization is a separate future phase; preserve existing records and comments pending an approved migration.
