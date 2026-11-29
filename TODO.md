# TODO

Last updated: 2026-11-29

## Navigation follow-up

- [ ] Wire the primary "Report" CTA (desktop and mobile headers) to
      `/{locale}/sos/new`. It is currently an inert placeholder (`href="#"`).
- [ ] Replace remaining placeholder nav/menu/footer destinations (`to: '#'`)
      with real locale-prefixed routes once those pages exist.

## Situation map follow-up

- [ ] Mask precise SOS coordinates in the public feed before launch. The map
      currently renders exact locations for development.
- [ ] Confirm the affected-areas list endpoint returns polygon geometry
      (PostGIS `ST_AsGeoJSON`). Until then the situation map uses fixtures.
- [ ] Replace the situation feed fixture with MSW handlers and a TanStack Query
      hook once the `/situation/feed` backend endpoint exists.

## i18n follow-up

- [ ] Native review of 150 machine-drafted keys: 50 each for `as`, `hi`, `bn`.
      Source: `src/lib/i18n/review-status.json`.
      `npm run check:i18n:release` stays red until this list is empty.
- [ ] Assamese quality review: use Assamese vocabulary and `ৰ`/`ৱ`; never copy Bengali.
- [ ] Crowdin/Weblate first sync + round-trip check.
      Blocked: no `CROWDIN_PROJECT_ID` / `CROWDIN_PERSONAL_TOKEN`.
- [ ] Choose a CI provider and wire normal checks (`check:i18n`).
      Wire `check:i18n:release` into the release or deploy pipeline.
      See `docs/ci.md`.
- [ ] SSR/prerender for localized SEO. Client-rendered `hreflang`/`canonical` is not equivalent.
- [ ] Hosting rewrite: send every path, including `/{locale}/...`, to `index.html`.
- [ ] Optional: integrate the live timer into the desktop header (hook exists only).
- [ ] Optional: localize the hardcoded sheet `Close` label if the shadcn sheet is adapted.

## PWA rollout follow-up

- [ ] When PWA goes live, set `VITE_PWA_ENABLED=true` in the build environment
      before running `npm run build`, then deploy the newly built artifacts.
      Changing the flag on a prebuilt artifact does not enable the PWA selected
      by `vite.config.ts`.
- [ ] When offline-sync caches are introduced, name them outside the app
      precache cache name (they survive the kill switch) or intentionally
      include them (they die on disable). Decide then.
- [ ] Keep the app precache cache name construction in
      `src/lib/pwa/tombstone-sw.js` in sync with `src/lib/pwa/cleanup.ts`.
- [ ] The tombstone service worker must never gain a fetch handler.

## Verification

```bash
npx tsc -b
npm run lint
npm run test:run
npm run check:i18n
npm run check:i18n:release  # expected to fail until drafts are reviewed
npm run build
```
