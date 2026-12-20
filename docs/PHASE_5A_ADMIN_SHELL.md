# Phase 5A — Admin workspace foundation

This is the replacement for the proposed PR #7 restyle. It intentionally does not redesign the legacy CRUD panels or Learning.

## Scope

- Protected /admin/dashboard uses a dedicated Shell (no public header/footer/chat widget).
- Grouped collapsible desktop sidebar, mobile navigation sheet, breadcrumbs, theme, logout, portfolio link and keyboard command palette.
- Dashboard uses real authenticated overview data, including latest record timestamps and contact messages awaiting reply. It does not invent unread state or a revision audit trail.
- Existing CRUD components are lazy-loaded; /admin/learning remains unchanged. Deep links use /admin/dashboard?tab=...; the route and base path remain unchanged.
- Publish Now queues the existing automatic snapshot publisher; it is a no-op when caught up. A queued request is not a Published acknowledgement.
- Record search, full table/drawer CRUD, reorder, persisted project types, inbox unread/archive, undo, settings redesign and revision rollback belong to the subsequent incremental PRs.
- Command palette searches available navigation/actions, not every database record.

## Backend dependency

Deploy the accompanying backend PR first. It adds authenticated GET /api/admin/overview and POST /api/publication/publish without changing existing contracts or database schema. Keep existing production bindings and secrets; do not use the isolated test Worker configuration for production.

## Test checklist

- [x] npm run build
- [x] npm run lint (seven existing Learning warnings)
- [x] node --test scripts/test-*.mjs (12 passed)
- [x] Strict app type check: 23 existing Learning errors remain (17 LearningManagementPanel, 1 PhaseSection, 3 Timer, 2 TaskDetail); no new admin errors. Non-Learning errors fixed.
- [x] Isolated D1/KV: password auth, unauthorized endpoint rejection, synthetic create/edit/delete, live counts, automatic publication, manual publication, idempotent already-published request, acknowledgement.
- [x] Preview dashboard, desktop light/dark, Ctrl+K/filter/Enter, collapsed sidebar, 360px mobile layout and Escape/focus restoration.
- [x] Existing Learning route opens; no mutations to Learning or production.
- [ ] Before production switch: review both PRs, deploy backend first, verify production read-only health and auth, then deploy the frontend and verify GitHub Pages paths. No production write tests.

All mutation testing used synthetic data in a distinct Worker, D1, KV and Durable Object. No production credentials or data were imported. Real email delivery is not configured on that Worker.
