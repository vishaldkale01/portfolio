# Phase 0A staging and cutover gates

Staging Worker: `https://portfolio-migration-staging.vishaldkale01.workers.dev`.
Existing production configuration remains unchanged.

## Preview
```sh
cp .env.staging.example .env.staging.local
npm run dev -- --mode staging
```
Set `PORTFOLIO_API_URL` and `PUBLIC_SNAPSHOT_URL` repository variables only at approved cutover.
The deployment workflow uses the variables, with the original API default when unset.
The daily/manual refresh workflow fails without the URL and retains the old bundled snapshot.
Only the public projection is committed; no MongoDB dump, admin hashes, contacts or notes.

## Admin account
Choose a new >=16-character password in the Cloudflare Dashboard Worker **Settings > Variables and Secrets**, replacing the secret `ADMIN_BOOTSTRAP_PASSWORD` before first login. The initial random staging secret is not disclosed; the first successful login hashes the chosen password into D1. Remove the bootstrap secret after login. Keep JWT_SECRET separate. Never add these to Vite env vars.
Configure the approved transactional email provider via Worker secrets `EMAIL_API_KEY`, `EMAIL_FROM`, and `EMAIL_PROVIDER`. Verify email delivery to a real controlled address before enabling OTP or replying to contact messages.
A private log and hidden roadmap are admin-only. Public study progress and guest comments stay available.

## Publication
Every authenticated content mutation commits a D1 batch and increments the revision.
The server returns X-Saved-Revision after the transaction. The singleton snapshot-publisher Durable Object schedules a 2.5s debounce and writes one KV key. Publication confirmation is read via authenticated /api/publication. On failure the previous snapshot stays usable; the next successful save schedules a retry.
Edge TTL is 60 seconds; KV propagation and the browser SWR cache are eventually consistent.
The snapshot omits personal contact details: Contact uses the live settings endpoint.

## Verification and rollback
Verify actual login, OTP delivery, reply notification, CRUD, concurrent saves, timers, guest comments, hidden plan access, all public routes, outage behavior, mobile and A11Y before production cutover.
Take a consistent final MongoDB export and reconcile D1 prior to switch; do not delete MongoDB or Render.
If production is switched, roll back by restoring API URL configuration and redeploying. Changes written after cutover require reconciliation before pointing writes back at MongoDB.
