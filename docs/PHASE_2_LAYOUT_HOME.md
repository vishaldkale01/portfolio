# Phase 2 — Layout + Home

- MainLayout retains the route tree, task/dashboard full-width layouts, skip link and chatbot provider. Navigation focuses main content after route changes; forward navigations scroll to top, browser history navigation does not forcibly reset it. The header remains 64px high for the existing admin sidebar.
- Mobile navigation is an inline disclosure, not a modal: keyboard accessible, Escape dismisses, and navigation or resizing closes it. Active links expose aria-current. Footer is on public/non-workspace routes. Account action and settings visibility behavior remain compatible.
- Home retains independent resource loads, retries, snapshot/fallback and visibility gating. Only untouched original hero field values use the new editorial copy; custom admin values still win. Skills are deduplicated for display only.
- TradeStacks and Node.js microservices highlights use owner-provided descriptions (no invented metrics). They are editorial content, gated by the projects visibility setting, not new D1 records. Current projects/experience/skills and social links still come from the actual snapshot/API. Phase 3 will handle case study pages and their content model.
- Chat header and opening label now disclose simulated responses. Full chatbot visual redesign remains a later phase.
- No contract, persistence, provider or dependency changes.

## Test checklist
- npm run build; npm run lint
- node scripts/test-design-system.mjs; node scripts/test-home-presentation.mjs
- node scripts/test-api.mjs; node scripts/test-public-data.mjs; node scripts/test-snapshot-cache.mjs
- Preview at 360px, desktop, both themes: no horizontal overflow, visible focus, active links, mobile Escape/resize, skip link, CTA links, footer, current data.
- Verify protected routes, admin layout, 404, public roadmaps; do not modify production records during QA.
- Full internal-page contrast and chatbot layout remain for their dedicated phases.
