# Phase 3 — Projects & editorial case studies

- `src/pages/Projects.tsx`: upfront editorial studies plus a separately loaded public catalog, retained category filters and custom categories, empty/loading/error/retry feedback.
- `src/pages/CaseStudyDetail.tsx`: lazy routes /projects/case-studies/tradestacks and /projects/case-studies/event-driven-backend; context, stack, data-flow, tradeoffs, documented outcomes and limitations.
- `src/pages/ProjectDetail.tsx`: lazy route /projects/:projectId resolves against existing public catalog, so admin changes and deletion are reflected on snapshot refresh. Hidden/private records never render, even in the authenticated public UI.
- `src/types/caseStudy.ts`, `src/constants/caseStudies.ts`, `src/utils/projectPresentation.ts`, `src/components/projects/*`: reusable content model and presentation. Home uses the same editorial source and links catalog titles to details.
- Existing project fields and both existing link aliases (githubUrl/githubLink, liveUrl/demoLink) are respected; reject invalid and non-http(s) external URLs.
- TradeStacks content follows the public engine README: live market data plus paper/virtual execution only. Home copy is aligned; no measured performance/profitability claims. Node.js content uses owner-provided architecture; no undisclosed client details or metrics. Editorial data lives in version-controlled content, while admin catalog data remains D1/KV-backed. Adding editable structured case studies to D1 would require a separately approved content-schema change; this PR doesn't mutate production records.
- No dependencies, API client, Worker, admin workflow, or GitHub Pages configuration changed.

## Regression checks
- npm run build / npm run lint
- node scripts/test-project-presentation.mjs
- node scripts/test-design-system.mjs / node scripts/test-home-presentation.mjs
- node scripts/test-api.mjs / node scripts/test-public-data.mjs / node scripts/test-snapshot-cache.mjs
- Verify desktop and 360px, light/dark, keyboard focus, category filtering, no-results, both case studies, links to real catalog detail, unknown identifiers, refresh/deep links, in-page navigation, Home links.
- Strict app TypeScript check: compare with pre-phase baseline; fix project-scope errors and report existing issues in other modules separately.
