# Public Situation Map API Plan

**Status:** Implemented (frontend) — live SOS + affected areas, viewport
refetch, SOS polling, truncated notices, and detail popups are in place.
Backend SOS masking verification remains pending (see `TODO.md`).
**Date:** 2026-12-14
**Feature:** `src/features/situation`
**Related:** [TODO.md](../TODO.md) → "Situation map follow-up"

## 1. Summary of decisions

1. **Separate public endpoints per entity** — the map fetches affected areas and SOS requests from separate, unauthenticated endpoints and composes them in the frontend. A single aggregate `/situation/feed` endpoint is *not* the target design (see §11 for the fallback if it already exists backend-side).
2. **No page-number pagination for map layers.** Each endpoint returns *all* features matching the disaster, status filter, and viewport (`bbox`), reduced by zoom-based simplification/clustering and bounded by a safety limit. `meta.truncated` reports when the limit was hit.
3. **Cursor pagination only for chronological list views** (e.g. a future SOS list page), never for map data.
4. **Unauthenticated but public-shaped.** No auth is required, yet responses must contain only public summary fields: no reporter names/mobiles/messages, and SOS coordinates must be masked/generalized before launch.
5. **Per-layer freshness and failure isolation.** Areas and SOS have different update rates, payload sizes, and cache lifetimes; the UI must render each layer independently so one failing endpoint never blanks the whole map.

These decisions supersede the earlier combined-feed assumption in `src/features/situation/api/situation-feed.ts` (`situationFeedSchema`) and the corresponding `TODO.md` item. The combined schema may remain temporarily during migration, but new implementation work follows this plan.

## 2. Background — current state

- `SituationPage` (`src/features/situation/pages/situation-page.tsx`) renders `SituationMap` with the static `situationFeedFixture`, behind a `SituationDemoNotice`.
- `src/features/situation/api/situation-feed.ts` contains Zod schemas only (`situationAreaSchema`, `sosRequestSchema`, `situationFeedSchema`). There is no fetcher, TanStack Query hook, or MSW handler for the map yet.
- `SituationMap` receives a single `feed` prop (`{ areas, sosRequests }`), converts each array to GeoJSON via `src/features/situation/utils/to-geojson.ts`, and toggles layer visibility client-side.
- No GET list endpoints are consumed by the frontend today. Mutations exist: `POST api/v1/sos`, `POST api/v1/affected-areas`, `POST api/v1/relief-requests` (see each feature's `api/create-*.ts`).
- App-wide defaults already exist and should be reused: one shared Ky client (`src/lib/api-client.ts`), typed config incl. `getDisasterRefId()` (`src/config/api.ts`), a `QueryClient` with 30s `staleTime` and retry only for retryable errors (`src/app/providers/query-provider.tsx`), normalized errors (`src/lib/api-error.ts`), and MSW (`src/testing/mocks/server.ts`, handlers defined per test following the affected-area/relief-requests pattern).

## 3. Goals and non-goals

### Goals

- Replace the fixture with live public data for affected areas and SOS requests.
- Keep each layer independently cacheable, pollable, and resilient to the other layer failing.
- Bound payload size for low-bandwidth users (rural Assam, tiered mobile networks) via bbox filtering, zoom-aware simplification/clustering, and safety limits.
- Make adding a future map layer (relief camps, shelters, water levels) a self-contained change: one endpoint + one hook + one toggle.
- Preserve the existing architecture rules: feature-owned API modules, no cross-feature imports, Zod validation at the boundary, TanStack Query owning server state, localized error messages via `getApiErrorKey`.

### Non-goals (v1)

- Authentication/authorization on map endpoints (explicitly not required).
- A combined aggregate feed endpoint, WebSocket/SSE live updates, or vector tiles (MVT) — revisit only under the scale triggers in §11.
- Detail-on-click payloads beyond the summary fields; a separate detail endpoint can be added later if popups need more.
- Realtime pan/zoom refetching — bbox support lands in the contract first; viewport-driven refetch is a later increment (§8, Increment 4).

## 4. Decision rationale

### 4.1 Separate endpoints vs. one aggregate feed

| Concern | Separate endpoints (chosen) | Single aggregate feed |
|---|---|---|
| Payload/freshness per layer | Areas (heavy polygons, slow-changing) cache/poll independently from SOS (tiny points, fast-changing) | One cadence and one cache entry; every SOS poll re-validates all polygons |
| Failure isolation | A degraded SOS endpoint still shows areas, and vice versa — critical during flood peaks | All-or-nothing; slowest query gates all layers |
| Future layers | Add endpoint + toggle; existing layers untouched | Feed grows for every user; versioning and cache invalidation couple all layers |
| Initial latency | Two parallel requests on one origin (HTTP/2/3) — negligible difference; layers paint as they arrive | One request, but waits for the slowest (usually polygon serialization) |
| Consistency | Layers may differ by seconds — irrelevant for public situational display; each layer carries its own `generated_at` | Single atomic snapshot — nice, but not operationally required |
| Backend ownership | Matches existing resource POSTs (`/affected-areas`, `/sos`); teams own their resource | New BFF-style read model joining two domains; extra endpoint to design/test/version |

Authentication does not change this decision: what matters is that responses are *shaped* for public consumption (summary fields, masked coordinates), which each endpoint must guarantee regardless of packaging.

### 4.2 "All in viewport" vs. pagination for map data

Page-number/offset pagination is wrong for maps: pages are arbitrary date-ordered subsets, so page 1 may show only one district; fetching all pages costs more than one "all matching" response; and new SOS records arriving during a crisis shift offset pages, causing duplicates/gaps.

Instead, spatial parameters do the bounding:

- `bbox` bounds *where* (server-side `ST_Intersects`, so polygons crossing the edge are included whole).
- `zoom` bounds *detail* (simplification tolerance for polygons; clustering for SOS points).
- `limit` is only a safety guardrail. Hitting it must degrade gracefully (stronger clustering/simplification) and set `meta.truncated`, never silently drop features.

Cursor (keyset) pagination remains the right tool for chronological lists such as the future SOS list page (`src/features/sos/pages/sos-list-page.tsx` is currently a heading-only placeholder): page size ~25–50, newest first, stable sort by `(created_at, id)`, opaque `next_cursor`. The same resource endpoint may support both modes, but the map must never use list pagination.

## 5. Proposed backend API contract

> Exact paths, ID naming (`id` vs `ref_id`), and snake_case-vs-camelCase wire format must be locked with the backend in Increment 0 (§8). Existing create endpoints use paths `api/v1/sos` and `api/v1/affected-areas` with a `{ data: … }` envelope; list endpoints should follow the same conventions, with any casing differences adapted at the frontend boundary (parse once, pass validated types inward).

### 5.1 Common parameters

| Parameter | Required | Notes |
|---|---|---|
| `disaster_ref_id` | Yes (confirm) | Every existing write is scoped to a disaster; map reads should be too. Frontend reads it via `getDisasterRefId()`; missing/invalid config surfaces as a normalized configuration error, not a silent unscoped query. |
| `bbox` | No | `west,south,east,north` in degrees. Absent ⇒ whole disaster (used for the initial statewide Assam view). Validate ranges and ordering server-side. |
| `zoom` | No | Integer 0–22 (frontend sends `floor(zoom)`). Drives polygon simplification and SOS clustering. Absent ⇒ treat as lowest detail. |
| `status` | No | Comma-separated allow-list. Defaults below per resource. |
| `limit` | No | Safety cap agreed per resource (§5.4). Server clamps to its maximum. |

### 5.2 Affected areas

```
GET /api/v1/affected-areas?disaster_ref_id=<uuid>&bbox=<w,s,e,n>&zoom=7&status=reported,investigating,verified,disputed
```

Public summary fields per item (logical names; wire casing per Increment 0):

- `id`, `severity` (`low|medium|high|critical|unknown`)
- `verificationStatus` (`reported|investigating|verified|disputed|resolved`)
- `reportCount`, `createdAt`
- Geometry: GeoJSON `Point` or `Polygon` (`ST_AsGeoJSON`), simplified for the requested zoom (`ST_SimplifyPreserveTopology`). Point-only areas return `location`-equivalent point geometry (generalization TBD, §7).

**Default status filter:** exclude `resolved` from the public map by default (override via `status` if a "show resolved" toggle is ever added).

### 5.3 SOS requests

```
GET /api/v1/sos?disaster_ref_id=<uuid>&bbox=<w,s,e,n>&zoom=7&status=reported,active
```

Public summary fields per item:

- `id`, `status` (`reported|active` in map responses), `reportCount`, `createdAt`
- Location: **masked/generalized** point at high zoom (strategy decided in §7 — e.g. grid-cell centroid or deterministic jitter).
- At low zoom, items are **clusters** instead of points: `{ kind: "cluster", count, longitude, latitude }` produced server-side (grid/geohash aggregation). The exact cluster item shape is locked in Increment 0; the frontend GeoJSON conversion must handle both point and cluster features.

**Default status filter:** `reported,active` only; `resolved`/`cancelled` never appear on the public map.

Explicitly excluded from both resources: reporter name/mobile, free-text messages/descriptions, exact device coordinates for SOS, and any internal workflow fields.

### 5.4 Response envelope, limits, and caching

```json
{
  "data": [ … ],
  "meta": {
    "returned": 124,
    "matching": 124,
    "truncated": false,
    "generated_at": "2026-12-14T10:00:00Z"
  }
}
```

- `matching` = features matching disaster/status/bbox before limiting/clustering; `returned` = items actually sent.
- **Safety limits (starting guardrails, tune by measurement):** areas ~1,000 items with centroid fallback at low zoom; SOS ~2,000 points with cluster fallback. The real budget is bytes: aim for **< ~200–300 KB gzipped per layer** on first load, and monitor payload size/p95 latency against peak-event estimates.
- **Caching:** `ETag`/conditional GET plus `Cache-Control: public` with per-layer TTLs — areas several minutes, SOS ~30–60s. Frontend polling mirrors this (§8, Increment 3): SOS `refetchInterval` ~30–60s, areas long `staleTime` with no aggressive polling.
- **Rate limiting** on all public endpoints; clustering at low zoom also limits bulk scraping of individual points.

## 6. Frontend architecture (target shape)

Per `AGENTS.md` API-layer rules — verb-first files, fetcher + hook + key factory colocated, no cross-feature imports (`situation` must not import `sos/api/*` or `affected-area/api/*`; it owns public-summary modules for the map):

```
src/features/situation/
  api/
    get-affected-areas.ts    # schema, fetcher, useGetAffectedAreas, areaKeys
    get-sos-requests.ts      # schema, fetcher, useGetSosRequests, sosKeys
    situation-areas.ts       # shared SituationArea domain schema + geometry validation
  mocks/
    fixtures/                # per-resource fixtures (split from situation-feed fixture)
  …components/pages/utils    # SituationMap props change: feed → areas + sosRequests
```

- `SituationPage` calls both hooks in parallel and composes the results. Each query keeps its own `isPending`/`isError`/retry state; the page renders per-layer loading/error/empty/truncated notices (localized via new `en.json` keys) while still showing the successful layer.
- `SituationMap` props become `{ areas, sosRequests }` (plus cluster items in the SOS array once clustering lands). `toAreaFeatureCollection` / `toSosRequestFeatureCollection` stay the single GeoJSON conversion point and gain cluster handling then.
- Query keys include every parameter that changes the response: `['situation', 'areas', { disasterRefId, bbox, zoom, status }]` (and the SOS equivalent). Round `bbox` to a coarse grid and expand by a margin before putting it in a key, so small pans don't fracture the cache.
- Errors flow through the shared client/`normalizeApiError` and render via `getApiErrorKey` — never raw server messages. Mutations elsewhere (create SOS/area) must invalidate the corresponding map keys if same-session creation should appear immediately; otherwise polling covers it (decide in Increment 3).

## 7. Privacy and safety requirements

- **SOS masking is a launch blocker** (carried over from `TODO.md`). Precise coordinates of people in distress must never be served by a public endpoint — masking algorithm (grid size / geohash cell / jitter), minimum zoom for individual points, and cluster thresholds are decided with the backend in Increment 0 and covered by contract tests. Unauthenticated access makes this *more* important, not less.
- No PII in list payloads: no mobiles, names, or message text (§5.2–5.3 exclusions are contractual, tested by schema).
- Point-only affected areas: confirm whether hazard points may be exact or should also be generalized; polygons are public by design.
- Public endpoints get rate limiting and edge caching; consider serving only cluster counts below a minimum zoom to prevent point harvesting.

## 8. Implementation increments

Small, reviewable steps per the repo change workflow. Each increment must compile, pass lint/tests, and stop for review before the next begins. Proposed order; Increment 0 produces no code.

### Increment 0 — Contract lock (backend + frontend agreement)

- Confirm paths (incl. SOS collection naming), envelope, ID/casing conventions, and field lists (§5).
- Confirm `disaster_ref_id` requirement, default status filters, bbox validation rules.
- Backend confirms PostGIS polygon output (`ST_AsGeoJSON`) or point fallback, zoom simplification bands, SOS masking + clustering strategy and thresholds, safety limits, cache headers, and peak-volume estimates.
- Produce sample payloads (success, empty, cluster, truncated) to seed frontend fixtures/tests.
- Update `TODO.md` "Situation map follow-up" to point at this plan and drop the combined-feed assumption.

### Increment 1 — API modules, hooks, MSW (no UI change)

- Add `get-affected-areas.ts` and `get-sos-requests.ts`: Zod schemas (evolved from `situation-feed.ts`, incl. polygon ring validation), fetchers via `apiClient`, hooks, key factories.
- Split fixtures per resource in `src/features/situation/mocks/`; add MSW handlers following the existing per-test pattern (`setupServer` in `src/testing/mocks/server.ts`).
- Tests: schema parsing (valid polygon/point/cluster; invalid ring/coords rejected), query serialization (bbox/zoom/status/limit), hook success/empty/error via MSW.
- `SituationPage` still renders the fixture in this increment.

### Increment 2 — Wire the page with per-layer states

- `SituationPage` uses both hooks; `SituationMap` props change from `feed` to `areas` + `sosRequests`; remove `SituationDemoNotice` and fixture import once the real path is in place (update `situation-page.test.tsx`, which currently asserts the demo notice).
- Per-layer UI states: loading (existing `DelayedFallback`/skeleton conventions), inline error + retry per failed layer, empty-layer message, `meta.truncated` → "zoom in to see more" notice. New strings only in `en.json`; run `npm run check:i18n`.
- Integration tests via MSW: both succeed; one fails (other still renders); empty; truncated flag. Mock at the HTTP boundary — never mock hooks/fetchers.

### Increment 3 — Freshness and cache tuning

- Per-hook `staleTime`/`refetchInterval`: SOS ~30–60s polling, areas long-lived; keep last-good data visible during refetch (`placeholderData`/previous data) so polls don't flicker the map.
- Decide mutation invalidation: creating an SOS/area from this session invalidates the matching map key, or rely on polling.
- Verify cache headers/ETag behavior against the real backend; adjust TTLs if payload measurements demand it.

### Increment 4 — Viewport-driven fetching (deferred until triggered)

*Trigger: payload/latency/feature counts exceed the §5.4 budget, or render jank at peak volume.*

- Debounced `onMoveEnd` plumbing: extract camera → `{ bbox, zoom }`, quantize bbox, pass into both hooks; keep layer toggles client-side.
- Server clustering/simplification becomes user-visible at low zooms; update GeoJSON converters and MapLibre layers (cluster rendering, counts) with tests.

### Increment 5 — Optional detail and additional layers (future)

- Detail-on-click: separate `GET …/{id}` public summary endpoint; list payloads stay lean.
- Each new layer (relief camps, shelters, …) follows the same pattern: endpoint + feature API module + hook + toggle + legend entry. No changes to existing layers' contracts.

## 9. Backend task checklist

- [ ] Endpoints per §5 with OpenAPI/sample payloads; indexes on `(disaster_ref_id, status)`, spatial index, `created_at`.
- [ ] PostGIS geometry: `ST_AsGeoJSON` polygons, `ST_SimplifyPreserveTopology` by zoom band, `ST_Intersects` bbox filter.
- [ ] Public projections only; masked SOS coordinates; server-side SOS clustering.
- [ ] Envelope + `meta` (`returned`/`matching`/`truncated`/`generated_at`), safety limits with graceful degradation.
- [ ] `ETag`, `Cache-Control`, gzip/Brotli, rate limiting.
- [ ] Load estimate at flood-peak volumes (areas and SOS per disaster) and p95 latency/payload measurements against the §5.4 budget.

## 10. Verification

Per increment (repo convention): `npx tsc -b`, `npm run lint`, `npm run test:run`, `npm run check:i18n` (plus `npm run build` before release).

Additionally for this work:

- MSW-covered behaviors: success/empty/error/truncated/cluster per layer; one-layer failure isolation; missing `disaster_ref_id` config error.
- Manual checks: mobile viewport + throttled network (payload weight, layer paint order), keyboard/screen-reader access to layer toggles and retry actions, Assam statewide first load.
- Privacy spot-check: response payloads contain no PII fields and no precise SOS coordinates at any zoom.

## 11. Fallbacks and evolution triggers

- **If `/situation/feed` already exists backend-side:** ship v1 on it — one `get-situation-feed` fetcher/hook feeding the current `SituationMap` shape — and treat this plan's separate endpoints as the migration target. Do not build both long-term.
- **Split/modernize triggers** (aggregate or current design): gzipped payload consistently > ~300 KB per layer, > ~1–2k rendered features causing jank, SOS freshness requirement < 30s while areas need minutes, p95 latency dominated by polygon serialization, or a third layer being added.
- **Endgame at very large scale:** per-layer vector tiles (MVT) rendered directly by MapLibre — only if feature counts reach tens of thousands per disaster.

## 12. Open questions (resolve in Increment 0)

1. Exact resource paths and SOS collection naming (`sos` vs `sos-requests`); `id` vs `ref_id`; wire casing.
2. Is `disaster_ref_id` required on reads, or is there an "active disaster" default?
3. Default status sets per resource; is there a public "show resolved" toggle?
4. SOS masking algorithm/grid size and the minimum zoom for individual points; cluster cell sizing per zoom.
5. Polygon simplification tolerance per zoom band; point-only area generalization.
6. Expected peak counts per disaster (areas, SOS) and the agreed payload/latency budgets and safety limits.
7. Cluster item shape and whether MapLibre renders server clusters as styled points with counts (v1) — client-side GeoJSON clustering is *not* a substitute (it saves render cost, not bandwidth).
8. Should create-SOS/create-area mutations invalidate map queries in-session?

## 13. Acceptance criteria (v1)

- [x] Map renders live areas + SOS from the two public endpoints; fixture and demo notice removed.
- [x] Disabling/killing either endpoint (MSW/devtools) leaves the other layer fully usable with a localized retry affordance.
- [ ] Payloads contain no PII and no precise SOS coordinates; masking/clustering verified by tests. *(Backend rounds coordinates to ~100 m and clusters below zoom 12; a backend precise-coordinate test is still pending — see `TODO.md`.)*
- [x] "All in viewport" semantics with `bbox`/`zoom` supported contractually; no page-number pagination anywhere in map flows.
- [x] Per-layer caching/polling tuned (SOS fresher than areas); truncated responses surface a "zoom in" affordance instead of silently hiding data.
- [x] Gate commands green: `npx tsc -b`, `npm run lint`, `npm run test:run`, `npm run check:i18n`.
