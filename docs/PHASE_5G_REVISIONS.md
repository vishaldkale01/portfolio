# Phase 5G — Publishing & revisions
- Admin dashboard ?tab=revisions, System → Publishing, Overview → View revision history.
- Saved vs Published status still uses the existing /publication endpoint and X-Saved-Revision.
- History is protected and paginated. The detail drawer compares the selected historical portfolio checkpoint to current saved content, with expandable values, changes-only filtering, and a destructive confirmation.
- Restore requires an older checkpoint, a real content difference in UI, and a synchronized current revision; the server validates the expected revision atomically. It creates a newer revision rather than rewinding the counter.
- Restore includes projects (including hidden entries), project types, skills, experience and portfolio settings. Learning, comments, contacts, private account and sessions are excluded. The pre-restore current checkpoint stays available.
- History begins with the migration's synchronized baseline (if present) or the next successful publish. Deleted/imagined pre-migration checkpoints are not fabricated. Draft saves coalesced before a publish are not individually checkpointed. Last 20 restore audit events appear separately.
- Existing KV key, debouncing, public cache and localStorage fallback unchanged. No extra KV writes per revision; D1 checkpoint storage grows with published content. No automatic deletion policy introduced.
- Rollout: deploy backend migration 0004 and Worker before merging frontend; do not apply production migration until Phase 5G approval.
- Checks: npm run build, npm run lint, node --test scripts/test-*.mjs, strict diagnostic count; isolated backend actual saves/publish/restore and original records restored. Validate desktop and 360px views separately. Never test writes on production.
