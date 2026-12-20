# Phase 8E: learning management

## Scope
- Both `/admin/learning?view=manage` and the historical `?view=legacy` use the same protected AdminShell. The main learning workspace and public study routes are unchanged.
- Projects: search, status filter, create/edit/delete, public visibility, public preview, existing practice-roadmap seed.
- Milestones: create/edit/delete/order, import JSON. Deleting a milestone unassigns tasks rather than deleting them.
- Issues: single/bulk creation, edit/delete, exact stored statuses, priority and due date, existing detail drawer, notes, checklist, guest discussion/admin reply/moderation.
- Materials: lazy-loaded rich text and HTML editor; lessons, exercises (form and JSON), resources, flashcards, legacy concepts and confidence.
- JSON imports accept original nested/wrapped shapes, and copy prompts/paste/file. Sequential requests stop at the first error. Already committed rows remain; review before retrying.
- No API or database schema changes. Existing records are never migrated or rewritten by route changes. Automatic publication and revision indicator remain shared with AdminShell.
- The old code runner was a placeholder; the actual public study workflow is unchanged. Generic mock interview content is not presented as saved data.
- The previous manager files are retained unreferenced during review; the old interface is no longer reachable in the proposed build.

## Verification
- 41 automated tests passed, Vite build passed, lint passed (7 existing warnings).
- Strict TS check: 23 existing errors in legacy/public learning files, none introduced by this change.
- Authenticated test preview: legacy alias uses AdminShell; project list, milestone, all seven stored task statuses, rich material and practice forms loaded. 360px viewport showed wrapped layout and mobile navigation.
- Isolated Worker/D1 API: 22 assertions passed for project, visibility, milestone, reorder, task, full material, status, date, notes, guest comments, admin replies, deletion, unassigning tasks, and baseline project IDs.
- First QA run expected flattened comment POST responses; existing service returns `{data: comment}`. Corrected harness and reran successfully.
- Before merge: complete actual browser write workflows (including project/milestone import, bulk add, material save, publish status and keyboard/focus guard) and remove unreferenced legacy source only once feature parity is approved.
