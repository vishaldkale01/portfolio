# Phase 9A — Regression baseline

## Audit (2026-12-21)
Read-only production browser: Home, Experience, Projects, both editorial case
studies, project detail, Learning, task lesson/practice/discussion, Contact,
simulated chat, catch-all 404. Authenticated: Overview, Skills, Projects,
Project types, Experience, Inbox list, Settings, Publishing/revisions and
Learning (My issues, Board, Projects, Backlog, Archive, Manage learning).
Inbox message detail was not opened because it marks messages read. No
production forms were submitted. Mobile/responsive and complete keyboard
audit remain separate follow-up work.

## Verified regressions
- An in-flight token refresh could restore a token after logout; a delayed
  401 could expire a newer login. Auth operations now capture a session epoch
  and token; only that session may be replaced or expired.
- A successful HTTP verification did not require valid=true. Protected
  routes remain gated until the verified response.
- The non-development API default still referenced the legacy Render service.
- The staging example pointed at the production Worker. It now points at
  portfolio-admin-test, including its snapshot endpoint.
- PRs did not have a pre-deploy CI workflow. The added workflow runs lint,
  tests and build on pull requests without deploying.

## Validation
- Frontend: 48 tests, lint, strict TypeScript + Vite build, 404 artifact.
- Backend: 20 isolated SQLite/mocked-mail/publisher tests, strict TypeScript,
  esbuild bundle. Backend companion PR adds auth contract tests only.
- Cloudflare test Worker bound to separate D1/KV: password login, verify,
  refresh, public endpoints, protected endpoint access with/without auth,
  project type list, inbox list, publication/revision list, roadmap and task
  create/edit, guest comment, publication and cascading delete.
- Staging data restored: counts match all pre-test collections (3 roadmaps,
  9 tasks, 1 phase, etc.). Revisions are monotonic 174 -> 178, both saved and
  published. Temporary test credentials restored and test session revoked.
- No real email was sent in this phase; contact and OTP are covered by the
  existing isolated mock-transport test cases.
- The new frontend build targets staging, but the patched browser bundle
  was not deployed to the staging UI Worker. Production browser smoke checks
  were read-only against the currently live release.

## Safety
Run `npm test` and `npm run lint` before building. Copy
`.env.staging.example` to `.env.staging.local` for Vite's staging dev
mode (`npm run dev -- --mode staging`). For a staging build export both
VITE variables as shown in the PR workflow. Never use the Worker named
portfolio-migration-staging for mutation testing; despite its name it serves
production. No database schema, existing record or API shape changed.

Do not merge or deploy until the owner reviews and approves.
