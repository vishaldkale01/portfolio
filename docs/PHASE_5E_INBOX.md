# Phase 5E — Inbox
- Separate message list and detail; mobile detail/back navigation; search sender/email/content/reply, unread/replied/pending/archive filters and date sort.
- Read/unread and archive are separate from reply status and stored per message. Legacy pending messages default unread; legacy replied messages default read. No schema migration.
- Explicit mark-read action (opening a message does not write D1); badge counts non-archived unread messages, dashboard displays pending replies independently. Archive preserves all content.
- Existing contact submission/reply and grouped list are unchanged apart from additive message state. Delete now returns a 10-minute undo token, restoring the exact original document. Existing authenticated client contract remains valid.
- Email confirmation and no automatic write retry; draft survives switching messages and failed delivery, browser reload/close warns about drafts. Full workspace navigation guard and global revision rollback are separate phases.
- Private contact fields never enter the public snapshot; existing revision workflow remains and writes are debounced.
- Backend first after approval. Verify auth, read/archive, reply (mock transport and isolated no-mail failure), delete/undo, snapshot privacy, full tests and desktop/mobile before production. No production writes used for testing.
