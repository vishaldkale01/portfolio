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
- The obsolete LearningManagementPanel.tsx and LegacyAdminLearning.tsx are removed. Historical links remain supported by the replacement route.

## Verification
- 42 automated tests passed, Vite build passed, lint passed (2 existing TaskDetail warnings).
- Strict TS check: 6 remaining pre-existing errors (PhaseSection: 1 incorrect prop; Timer: 3 response-union errors; TaskDetail: 2 unused declarations). Removing the old manager eliminates 17 of the original 23; no new strict errors.
- Authenticated test preview: legacy alias uses AdminShell; project list, milestone, all seven stored task statuses, rich material and practice forms loaded. 360px viewport showed wrapped layout and mobile navigation.
- Isolated Worker/D1 API: 22 assertions passed for project, visibility, milestone, reorder, task, full material, status, date, notes, guest comments, admin replies, deletion, unassigning tasks, and baseline project IDs.
- First QA run expected flattened comment POST responses; existing service returns `{data: comment}`. Corrected harness and reran successfully.
- Authenticated browser write QA passed: wrapped project/milestone imports, bulk issue creation, lesson/exercise editing (including HTML source and visual editor), confidence, resource, flashcard, persisted test cases and status/priority preservation. Verified writes independently in isolated D1, and Saved/Published revision synchronization.
- Keyboard QA passed: drawer focus trap, Escape, restore focus, dirty import/bulk description-only discard prompts. Final regression checks passed for stable rich editor identity when deleting earlier lesson sections and malformed exercise JSON rejected without writing.
- Synthetic QA project deleted through the UI; isolated database returned to three plans, one phase, nine tasks, no orphan records, revision 125 published with no error. QA credentials/session revoked and temporary preview bindings removed. Production data untouched.
- No PR-triggered CI workflow is configured; these are local build/lint/test and isolated staging results. Production deployment remains subject to merge approval.
