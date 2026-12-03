# Relief Requests Creation Page — Handoff Plan

Last updated: 2026-12-03
Repository: `/Users/kaju/code/techcollective/flood-response-frontend-react`
Branch: `feature/relief-requests`
Last commit: `d4e0922 feat(relief-requests): add need details and entry links`

This document is the continuation plan for another agent.

**Status update:** after Increment 1 was committed, the user revised the scope:

- Quantity and unit were removed from the page for now.
- The need-details section now contains item description, beneficiaries, and
  urgency. Item description, beneficiaries, and urgency are required.
- The need-details section and the mobile-menu/desktop-footer links are
  committed.
- Delivery-point empty state, fulfillment card, sticky actions, validation,
  and home quick-action links remain.

Working tree: clean; this plan document is committed.

---

## 1. Goal

Build the citizen “Request Relief Resources” creation page, UI first.

- No API calls, no TanStack Query, no Zod, no persistence, no offline queue.
- Same design for mobile and desktop: one responsive component tree, centered
  single column (`max-w-2xl`).
- The existing app shell header/footer stays. Do not add a second top app bar.
- Route: `/{locale}/relief-requests/new`
- Feature: `src/features/relief-requests/`

## 2. Product decisions locked with the user

1. **Chrome**: keep the global header/footer. Add an in-content back link and
   page `h1`. Do not reproduce the mock’s top bar. Do not add a Volunteer link
   (no destination exists).
2. **Bottom actions**: sticky submit bar only. Do not add the mock’s
   “Map / Relief Requests” bottom tabs.
3. **Live states**: use honest empty states. Do **not** show:
   - “Offline (3 Queued)”
   - “GPS Locked”
   - sample Jorhat coordinates/address
   - “Saved locally · Broadcasts instantly on reconnect”
4. **Translations**: machine-draft new values into `as.json`, `hi.json`, and
   `bn.json`, and append the new keys to `review-status.json` for each locale.
   This keeps `npm run check:i18n` green. `check:i18n:release` stays red as
   expected (295 drafts per locale as of this update).
5. **Scope fields**: item description, beneficiaries, and urgency are
   required. Quantity and unit are intentionally omitted for now.
6. **Submission**: local validation only. On valid submit, show a localized
   inline notice that submission is not connected yet. No fake success, no
   fake reference ID.
7. **Gates and review**: finish one increment, run the gates, stop for user
   review. Do not commit unless the user explicitly asks.

## 3. Design references

- Mock image:
  `/Users/kaju/Documents/tech collective assam/UI designs stitch/screens/mobile /relief_request/screen.png`
  (note the space in `mobile ` in the directory name)
- HTML mock:
  `/Users/kaju/Documents/tech collective assam/UI designs stitch/screens/mobile /relief_request/code.html`
- Design tokens/spec:
  `/Users/kaju/Documents/tech collective assam/UI designs stitch/screens/mobile /relief_request/DESIGN.md`

Important: the mock contains placeholder/live-state copy that must not be
rendered as real status (see decision 3 above).

## 4. Repository conventions that matter

- Architecture is Bulletproof React: `shared → features → app`.
- Never import across features. In particular, do **not** import:
  - `affected-area`’s `MapPreview`
  - `affected-area`’s `OptionRadioIndicator`
  - any other feature’s components/hooks/api
- No barrel files. Import files directly.
- Files are kebab-case. Components are named exports.
- Use `@/*` alias for shared imports. Relative imports only within this feature.
- Use `import type` for type-only imports (`verbatimModuleSyntax`).
- Tailwind v4 semantic tokens only. No `tailwind.config.js`.
- Use `cn()` from `@/lib/utils` for conditional classes.
- All UI copy must go through `en.json`; no hard-coded strings in components.
- Numeric inputs must use `type="text"`, `inputMode="numeric"`, and call
  `normalizeDigits` from `@/lib/normalize-digits` on change.
- Do not use `type="number"` (rejects Bengali/Devanagari digits).
- Minimum 44px touch targets, visible focus rings, semantic controls.
- Do not export non-components from component files (react-refresh lint).
- `react-refresh/only-export-components` is disabled for `routes.tsx` and
  `src/app/router.tsx` only.

## 5. Current state

Route is registered in `src/app/router.tsx` via `reliefRequestRoutes`.

Feature files present:

```
src/features/relief-requests/
├── routes.tsx
├── layouts/relief-request-layout.tsx
├── pages/request-relief-page.tsx
├── pages/request-relief-page.test.tsx
├── components/request-relief-intro.tsx
├── components/need-category-grid.tsx
├── components/need-category-option.tsx
├── components/need-details-card.tsx
├── contexts/relief-request-draft-context.ts
├── contexts/relief-request-draft-provider.tsx
└── types/relief-request-draft.ts
```

Current behavior:

- Page intro: back link, overline, `h1`, description.
- Six need categories in a 3-column radio-card grid.
- Need details card: item description, estimated beneficiaries, and urgency.
  All three fields are required. There is no quantity or unit field.
- Category and field state live in the feature-local draft context.
- Mobile header menu links to `/relief-requests/new`.
- Desktop footer links to `/relief-requests/new`.
- No delivery point, fulfillment card, actions, validation, or submit yet.

Current draft shape:

```ts
export type ReliefNeedCategory =
  | 'food'
  | 'water'
  | 'medical'
  | 'shelter'
  | 'boat'
  | 'other'

export type ReliefUrgency = 'critical' | 'urgent' | 'moderate'

export type ReliefRequestDraft = {
  category: ReliefNeedCategory | null
  itemDescription: string
  beneficiaries: string
  urgency: ReliefUrgency | null
}
```

Draft context API currently:

```ts
type ReliefRequestDraftContextValue = {
  draft: ReliefRequestDraft
  selectCategory: (category: ReliefNeedCategory) => void
  updateDraft: (patch: Partial<ReliefRequestDraft>) => void
}
```

Catalog keys added so far:

```
reliefRequest.back
reliefRequest.intro.overline
reliefRequest.intro.title
reliefRequest.intro.description
reliefRequest.category.heading
reliefRequest.category.hint
reliefRequest.category.food.title
reliefRequest.category.food.description
reliefRequest.category.water.title
reliefRequest.category.water.description
reliefRequest.category.medical.title
reliefRequest.category.medical.description
reliefRequest.category.shelter.title
reliefRequest.category.shelter.description
reliefRequest.category.boat.title
reliefRequest.category.boat.description
reliefRequest.category.other.title
reliefRequest.category.other.description
reliefRequest.details.heading
reliefRequest.details.hint
reliefRequest.details.itemLabel
reliefRequest.details.itemPlaceholder
reliefRequest.details.voiceUnavailable
reliefRequest.details.beneficiariesLabel
reliefRequest.details.beneficiariesPlaceholder
reliefRequest.details.urgencyLabel
reliefRequest.details.urgencyPlaceholder
reliefRequest.details.urgency.critical
reliefRequest.details.urgency.urgent
reliefRequest.details.urgency.moderate
```

Review status currently tracks 295 machine-drafted keys per locale.

Verification after need details and links:

```bash
npx tsc -b
npm run lint
npm run test:run      # 36 files, 225 tests
npm run check:i18n
```

## 6. Increment 2 — Delivery point empty state + fulfillment card

The need details section is already implemented. This increment adds the two
remaining static sections.

### 6.1 Components to add

- `components/delivery-point-card.tsx`
  - Section heading: `3. Drop-off / delivery point` (new key).
  - No status badge.
  - Map placeholder card:
    - Neutral grid background using semantic border tokens.
    - No pin, no coordinates, no district, no address.
    - Empty-state copy: “Delivery point not captured yet” and a short
      supporting sentence (new keys).
    - Keep the mock’s privacy note: “Exact location details will be shared
      only with verified delivery teams as per crisis privacy protocol.”
  - GPS/map capture is deferred.

- `components/relief-map-preview.tsx`
  - Decorative grid map placeholder, no interaction.
  - Example class approach:
    `bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:24px_24px]`
  - Do not use the affected-area `MapPreview` component.

- `components/fulfillment-card.tsx`
  - Soft info card: `rounded-xl border border-primary/15 bg-primary-soft/50 p-4`.
  - Heading with check-circle icon: “Fulfillment & verification”.
  - Ordered list of three steps:
    1. Request queued and verified by local coordinator.
    2. Matched with nearby NGO or district supply depot.
    3. Track status via SMS / local broadcast.
  - Verification tip at the bottom (new key):
    “Mention if road is flooded and small boats are needed for delivery.”
  - Keep this static.

- Update `pages/request-relief-page.tsx` to render:
  - intro
  - need category
  - need details
  - delivery point
  - fulfillment card
  - keep everything inside `ReliefRequestDraftProvider`
  - gap between sections around `gap-5`

### 6.2 Increment 2 i18n keys (English copy)

Add to `en.json`; machine-draft to `as/hi/bn`; append to all three
`review-status.json` arrays.

```
reliefRequest.location.heading: "3. Drop-off / delivery point"
reliefRequest.location.emptyTitle: "Delivery point not captured yet"
reliefRequest.location.emptyDescription: "Location capture will be available when delivery coordination is connected."
reliefRequest.location.privacyNote: "Exact location details will be shared only with verified delivery teams as per crisis privacy protocol."
reliefRequest.fulfillment.title: "Fulfillment & verification"
reliefRequest.fulfillment.step1: "Request queued and verified by local coordinator"
reliefRequest.fulfillment.step2: "Matched with nearby NGO or district supply depot"
reliefRequest.fulfillment.step3: "Track status via SMS / local broadcast"
reliefRequest.fulfillment.tip: "Mention if road is flooded and small boats are needed for delivery."
```

Notes:

- Use typographic en dashes only where shown; ICU parsing treats plain text
  safely. No plural/select needed.
- Assamese must use Assamese vocabulary and `ৰ`/`ৱ`; never copy Bengali.
- Do not edit locale files for anything else.
- Append every new key to `review-status.json` under `as`, `hi`, `bn`.

### 6.3 Increment 2 tests

Extend `src/features/relief-requests/pages/request-relief-page.test.tsx`
(integration style, `renderWithProviders` + `MemoryRouter`).

Add tests:

- delivery point shows the empty-state copy and the privacy note; assert no
  sample coordinates (`26.7509` / `94.2037`) are rendered.
- fulfillment card shows its heading, three steps, and tip.
- keep existing category, intro, and need-details tests passing.

Run only the feature test while iterating:

```bash
npx vitest run src/features/relief-requests/pages/request-relief-page.test.tsx
```

Then run the full gates in section 10.

## 7. Increment 3 — Sticky actions, validation, submit stub

### 7.1 Actions component

Create `components/relief-request-actions.tsx`.

- Wrap the page content in a `<form onSubmit={handleSubmit}>` (do this in the
  page or a small client component; the sticky bar must be inside the form).
- Sticky bar requirements:
  - `sticky bottom-0 z-20` inside the page column, not `fixed`.
  - `border-t border-border bg-background/95 backdrop-blur`.
  - Safe-area padding: `pb-[env(safe-area-inset-bottom)]`.
  - Primary submit button full width, minimum 44px height.
  - Cancel link to localized home (`buildLocalizedPath(language, '/')`).
  - Do **not** render the mock’s “Saved locally …” note.
- Add bottom padding to page content so the sticky bar never covers fields.

### 7.2 Validation

Create a local validation helper, e.g.
`utils/validate-relief-request.ts`, returning a map of field errors.

Required fields:

- category
- itemDescription (trimmed, non-empty)
- beneficiaries (positive integer)
- urgency

Behavior:

- On submit, validate. If invalid:
  - set errors
  - `aria-invalid` and `aria-describedby` on fields
  - render localized inline errors
  - focus the first invalid field
  - do not show the not-connected notice
- If valid:
  - set a local `submitted` flag
  - render a localized inline notice with `role="status"` or
    `aria-live="polite"`:
    “Submission is not connected yet. Your request has not been sent.”
  - do not call fetch/API
  - do not show a fake success screen or reference ID
- Keep error state close to the page/draft provider; no global store.

New keys (English copy; add to all catalogs + review-status):

```
reliefRequest.actions.submit: "Submit relief request"
reliefRequest.actions.cancel: "Cancel"
reliefRequest.actions.notConnected: "Submission is not connected yet. Your request has not been sent."
reliefRequest.error.categoryRequired: "Select a need category."
reliefRequest.error.itemRequired: "Describe the items needed."
reliefRequest.error.beneficiariesRequired: "Enter the estimated number of people."
reliefRequest.error.beneficiariesInvalid: "Enter a whole number greater than 0."
reliefRequest.error.urgencyRequired: "Select an urgency level."
```

### 7.3 Increment 3 tests

Add to the page integration test:

- submitting an empty form shows all required errors and no not-connected
  notice.
- an empty or whitespace item description shows `itemRequired`.
- invalid beneficiaries (`0`, letters) show `beneficiariesInvalid`.
- completing all fields and submitting shows the not-connected notice.
- no notice is shown before submit.
- Cancel link points to `/en`.
- error fields expose `aria-invalid`.

## 8. Increment 4 — Entry-point completion

Already done:

- `src/app/components/mobile-menu/mobile-menu-config.ts`
  - `mobileMenu.item.requestRelief` is `to: '/relief-requests/new'`.
- `src/app/components/desktop-footer/desktop-footer-config.ts`
  - `footer.link.requestRelief` is `to: '/relief-requests/new'`.
- Tests added or updated:
  - `src/app/components/mobile-menu/mobile-menu-nav-link.test.tsx`
  - `src/app/components/desktop-footer/desktop-footer.test.tsx`

Remaining:

- `src/features/sos/components/sos-quick-actions-mobile.tsx`
  - add `to={buildLocalizedPath(language, '/relief-requests/new')}` to the
    request relief `QuickActionCard`.
- `src/features/sos/components/sos-quick-actions-desktop.tsx`
  - add the same `to` to the request relief `SosActionCard`.
- Update `src/features/sos/components/sos-quick-actions.test.tsx`:
  - mobile relief link href becomes `/en/relief-requests/new`
  - desktop relief link href becomes `/en/relief-requests/new`
- These are route-string changes only; do not import the relief feature from
  SOS.
- Run full gates and `npm run build`.

## 9. Deferred beyond this page

Do not add unless explicitly asked:

- API integration, TanStack Query, Zod, MSW
- offline queue, localStorage draft persistence, connectivity detection
- GPS capture, geocoding, interactive map
- relief requests list page (`/relief-requests`)
- bottom “Map / Relief Requests” tabs
- volunteer page/link
- page-level document title/meta beyond existing `LocaleHead`

## 10. Verification gates (every increment)

```bash
npx tsc -b
npm run lint
npm run test:run
npm run check:i18n
```

At the end of Increment 4 also:

```bash
npm run build
```

Do not expect `npm run check:i18n:release` to pass; it is intentionally red
while machine-drafted keys remain.

## 11. Useful commands / paths

```bash
npm run dev
# open http://localhost:5173/en/relief-requests/new
```

Key paths:

- Router: `src/app/router.tsx`
- Feature: `src/features/relief-requests/`
- English catalog: `src/lib/i18n/locales/en.json`
- Other catalogs: `src/lib/i18n/locales/{as,hi,bn}.json`
- Review tracking: `src/lib/i18n/review-status.json`
- Locale helpers: `src/lib/i18n/locale-segment.ts`
- Digit normalization: `src/lib/normalize-digits.ts`
- Test utils: `src/testing/test-utils.tsx`
- Reference pattern: `src/features/affected-area/components/report/situation/*`

## 12. Known gotchas

- The mock’s delivery coordinates and status chips are placeholders. Do not
  render them; use empty states.
- A native `<select>` does not reliably style individual `<option>` colors
  across browsers. Style the select container/text by selected value instead.
- Use `useId` for labels, hints, and error message ids.
- Sticky bar: `sticky bottom-0`, not `fixed`, so it does not cover the desktop
  app footer.
- Do not add `role="radiogroup"` over the fieldset unnecessarily; the current
  `fieldset` + `aria-labelledby` + `aria-describedby` pattern is intentional.
- `bg-primary-soft/50` and other token opacity modifiers work in Tailwind v4.
- The locale-less URL `/relief-requests/new` already redirects through the
  `:lang` route loader; no top-level redirect is required.
- Keep each increment compiling, lint-clean, tested, and reviewable.
- Stop after each increment for user review. Commit only when the user asks.
