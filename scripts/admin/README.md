# Admin helper scripts

Playwright scripts that drive the live admin panel (/admin). Set `ADMIN_PASSCODE` in the environment first.

- `imp.js <siteUrl> <passcode> <file.json>` — paste a JSON array of listings into Admin → Import (adds them to the approval queue).
- `approve.js` — approves every queued "Research import" listing (40 per run; run again if more remain). Reads `ADMIN_PASSCODE`.
- `patch.js <siteUrl> <passcode> <file.json>...` — applies update items `[{match:{name,islandId}, patch:{...}}]` (photo, photoCredit, longDescription, name, description, phone, email, website, locations, hours, tags, services, subcategories, source).
- `describe.py` — fact-only long descriptions from import data (`build(listing)`).

Run from the repo root: `node scripts/admin/imp.js https://potcake.potcake.workers.dev "$ADMIN_PASSCODE" data/imports/<file>.json`
