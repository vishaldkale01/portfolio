# Phase 5C — Projects and project types

The new admin project table includes search, taxonomy and status filters, sorting, featured quick edits, bulk deletion and a ten-minute exact-record undo. The drawer partitions Basics, Case study, Links and Media. Existing static editorial articles are unchanged; optional stored editorial text is displayed on existing project detail pages. A featured flag extends the Home current-work list without replacing the current-project flag. Project image URLs are optional; no file-upload contract is added.

Project type keys are immutable so label changes never require rewriting project records. The type list is read from the Worker, not memory. The backend PR and additive 0003 migration must deploy before this frontend. Admin saves remain automatic-publish; revision history/rollback is a later phase.

Test: build, lint, node --test scripts/test-*.mjs, full backend regression and isolated D1 smoke. Verify table filters, add/edit drawer, featured, taxonomy create/rename/delete (used types guarded), public detail, bulk delete/undo and publication. Verify mobile and keyboard flow before merge. Unsaved drawer close and refresh are guarded; browser SPA back is a separate shell-wide concern. Learning is unchanged.
