# Super Saint Study Bible — OVELU hosting handoff

## Founder directive (2026-11-29)
- Deploy Super Saint Study Bible / Sacred Scroll Viewer under **OVELU-controlled hosting**, with **bible.oveluai.com** as the proposed canonical subdomain.
- Do not use Replit hosting for this or any OVELU project. Preserve Replit workspaces as read-only source references until code, data, and assets are reconciled; do not delete anything.
- Preserve existing OVELU sites and follow separate acceptance, security, cost, and release approval rules. No new purchase or provider upgrade without approval.

## Confirmed starting point
- Source repository: `ginag8275-stack/study-bible` (default branch `master`).
- Stack: Next.js 14 (dynamic server/AI API route), Supabase authentication/database, PWA.
- HostArmada account: active Sitedust reseller service for `oveluai.com`; SSH connectivity is listed.
- `bible.oveluai.com` is **not yet attached to the hosting account**.
- Node.js Application Manager / Passenger and included-cost persistent Node runtime are **not yet verified**.
- Replit's Sacred Scroll Viewer workspace currently reports **no published deployment**.
- Current GitHub and Replit source parity, external data stores, credentials, and account-level subscriptions remain to be reconciled before a cutover.

## Implementation already provided in this branch
- `next.config.js` emits standalone Next.js output for a Node-capable OVELU host.
- `scripts/package-ovelu.sh` builds the distributable runtime and includes public and Next.js static assets, without including environment files.
- `/api/health` provides a liveness check; it does not prove database or AI readiness.

## Execution gate / deployment procedure
1. Verify the canonical source and export/backup **all** Replit-associated assets and data without overwrites. Confirm no remaining unreconciled functionality before migration.
2. On HostArmada, confirm **at no extra cost** a compatible persistent Node.js runtime, appropriate Node and npm versions, supported Passenger/app manager settings, permitted memory/CPU and process restart. This is not a static site.
3. Create the **new, isolated** `bible.oveluai.com` subdomain in cPanel, set its document root outside existing OVELU sites, and configure HTTPS. Never replace `oveluai.com`, Author Studio, staging, or Command Center directories.
4. Using an approved deployment runner with SSH access and non-production environment variables, install dependencies from the pinned lockfile, run tests, run `sh scripts/package-ovelu.sh`, and copy **only** the resulting standalone runtime to the isolated target.
5. Configure secrets through hosting settings (not in GitHub or web roots): Supabase URL and public anonymous key as appropriate; server-only role credentials; AI provider token; app URL `https://bible.oveluai.com`; enforce budget controls and suppress credential output.
6. Start the included-cost Node/Passenger app and verify `GET /api/health` returns HTTP 200 with status `ok`. Verify HTTPS, login, sessions, Bible reading, progress/notes retention, devotionals, AI refusal/fallback, costs, and mobile PWA.
7. Run independent authenticated end-to-end acceptance and backup/restore testing. Confirm accessibility and no unexpected redirect back to Replit.
8. Only after the accepted OVELU deployment is working and an explicit release decision is documented, retire any Replit publishing or preview use. Preserve source and backups. Do not enable ads, paid billing, unlicensed translations, or new spending as part of this migration.

## Critical constraints
- A subdomain and a built artifact alone do **not** establish a working migration; the destination must successfully serve the dynamic application and pass browser acceptance.
- Do **not** attempt a static HTML export to bypass missing Node support: that would remove authentication and AI endpoints.
- If HostArmada lacks included-cost Node/Passenger, stop rather than upgrade or silently move to a third-party host. Report the concrete hosting blocker and obtain the Founder's approval for an OVELU-controlled alternative.
- Keep this work in an isolated PR until peer review and verification; do not deploy over any existing live site.
