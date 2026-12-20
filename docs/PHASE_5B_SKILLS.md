# Phase 5B — Skills management

- Search, category filter, name/proficiency/manual sorting, category-grouped responsive table, bulk selection and deletion.
- Add/Edit drawer with a 50% default, synchronized slider and numeric field, inline category creation (category persists when the skill is saved).
- Quick-edit proficiency from the table; row actions, keyboard move arrows and desktop drag to reorder within a complete category. Reordering is disabled during search or non-manual sort.
- Unsaved drawer close confirmation and browser unload warning; existing routes remain.
- Batch delete has a 10-minute undo window. Undo restores original IDs and stored documents. The most recent undo token is retained in the browser session. Expired stored deletion records are cleaned on the next bulk deletion.
- Public snapshot and live GET /skills honor persisted display order. Unordered legacy skills retain alphabetical ordering. No schema migration or existing CRUD contract changes.
- The corresponding backend PR must be deployed before frontend at production cutover.

## Test scope
Frontend build, lint and automated regression suite; strict type check with 23 existing Learning diagnostics; backend unit tests including transactional batch delete/restore, reorder validation, revision increments and public order. Isolated Worker/D1/KV only for live writes. Learning and other legacy panels unchanged.

Live isolated validation: authenticated create/edit/reorder/delete/restore, same IDs and fields after undo, one saved revision per batch, public snapshot order and cleanup passed. Browser: quick action opened Add Skill; 50% default, zero input/slider sync, new category, actual save, inline edit, confirmation, undo, Escape discard guard, and 360px viewport with no horizontal overflow. The final minor desktop column-alignment adjustment was rebuilt and linted after the interactive preview. Browser back within the SPA is not yet covered by the dirty-form guard; close/cancel and document unload are covered.
