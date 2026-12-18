# TODO

Last updated: 2026-12-10

## Navigation follow-up

- [ ] Replace remaining placeholder nav/menu/footer destinations (`to: '#'`)
      with real locale-prefixed routes once those pages exist. The
      destinations that are currently placeholders:
  - Volunteer — `src/app/components/mobile-header/mobile-header.tsx`,
    `src/app/components/desktop-header/desktop-header-nav-config.ts`,
    `src/app/components/mobile-menu/mobile-menu-config.ts`,
    `src/app/components/desktop-footer/desktop-footer-config.ts`
  - NGO & Agency onboarding, Command Center portal —
    `src/app/components/mobile-menu/mobile-menu-config.ts`,
    `src/app/components/desktop-footer/desktop-footer-config.ts`
  - Privacy Policy, Crisis Data Terms —
    `src/app/components/mobile-footer/mobile-footer.tsx`,
    `src/app/components/desktop-footer/desktop-footer-config.ts`

      Use React Router `Link` with `buildLocalizedPath(language, path)` for
      internal destinations. Never mark a `'#'` placeholder as current.

## Situation map follow-up

Public map data sourcing (separate unauthenticated endpoints per entity,
all-in-viewport instead of pagination, phased frontend increments) is
planned in [docs/situation-map-api-plan.md](docs/situation-map-api-plan.md).
That plan supersedes the earlier combined `/situation/feed` assumption.

- [ ] Mask precise SOS coordinates before launch. The situation feed schema
      requires precise `location` points for SOS requests, and the map
      currently renders exact fixture locations for development. Decide how
      coordinates are generalized/masked (see plan §7).
- [ ] Confirm the affected-areas list endpoint returns polygon geometry
      (PostGIS `ST_AsGeoJSON`). The frontend schema already accepts Point or
      Polygon geometry, but the backend contract is unverified. Until then
      the situation map uses fixtures.
- [ ] Replace the situation feed fixture with MSW handlers and TanStack
      Query hooks per the plan's increments. The situation page still
      renders `situationFeedFixture` behind the demo notice, and there is
      no fetcher/hook/handler yet. TanStack Query and MSW are installed and
      used by the affected-area, relief-requests, and SOS features — follow
      that pattern.

## i18n follow-up

- [ ] Native review of 996 machine-drafted keys: 332 each for `as`, `hi`,
      `bn`. Source: `src/lib/i18n/review-status.json`.
      `npm run check:i18n:release` stays red until this list is empty.
- [ ] Assamese quality review: use Assamese vocabulary and `ৰ`/`ৱ`; never copy Bengali.
- [ ] Crowdin/Weblate first sync + round-trip check.
      `crowdin.yml` exists; blocked on credentials
      (`CROWDIN_PROJECT_ID` / `CROWDIN_PERSONAL_TOKEN` are not set locally).
- [ ] Choose a CI provider and wire normal checks (`check:i18n`).
      Wire `check:i18n:release` into the release or deploy pipeline.
      No CI provider is configured in the repo yet; `docs/ci.md` only
      contains example pipelines. See `docs/ci.md`.
- [ ] SSR/prerender for localized SEO. Client-rendered `hreflang`/`canonical`
      (via `LocaleHead`) is not equivalent.
- [ ] Hosting rewrite: send every path, including `/{locale}/...`, to
      `index.html`. No hosting rewrite config exists in the repo yet.
- [ ] Optional: integrate the live timer into the desktop header. The
      `useLiveTimer` hook exists and is tested, but is not used by any
      component yet.
- [ ] Optional: localize the hardcoded sheet `Close` label if the shadcn
      sheet is adapted. It is currently a hardcoded sr-only `Close` in
      `src/components/ui/sheet.tsx`.

## PWA rollout follow-up

- [ ] When PWA goes live, set `VITE_PWA_ENABLED=true` in the build
      environment before running `npm run build`, then deploy the newly
      built artifacts. Changing the flag on a prebuilt artifact does not
      enable the PWA selected by `vite.config.ts`.
- [ ] When offline-sync caches are introduced, name them outside the app
      precache cache name (they survive the kill switch) or intentionally
      include them (they die on disable). Decide then. No offline-sync
      caches exist yet; `src/sw.ts` only precaches and serves the app shell
      for navigations.
- [ ] Keep the app precache cache name construction in
      `src/lib/pwa/tombstone-sw.js` in sync with `src/lib/pwa/cleanup.ts`.
      They currently agree on the `workbox-precache-v2-` prefix; update both
      together if a custom precache `cacheName` is ever configured.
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
