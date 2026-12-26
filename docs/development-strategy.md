# Development strategy: admin + backend first, storefront last

Status: approved 2026-12-27. Complements `docs/blueprint.md`, which remains the architecture source of truth. Where the two disagree, the blueprint wins.

## Why this exists

ORDEX has two surfaces with opposite design pressures: an internal admin used daily by operators, and a storefront where the design is the product. This document pins how the two surfaces are built, connected, and sequenced, so future sessions build on these decisions instead of re-deriving them.

## Decisions

### 1. Two surfaces, one app

Route groups `(admin)` and `(store)` inside the single Next.js app, per the blueprint. No separate admin application, no monorepo split. Each group owns its layout shell: admin gets a fixed sidebar and topbar, storefront gets header and footer.

### 2. Admin UI: adopt, don't design

Base the admin on the installed shadcn/ui component set (style `base-rhea`). Neutral, dense, internal-tool aesthetic in the class of Shopify Polaris or the Medusa admin. One shell, one restrained palette. No custom design-system exploration for the admin surface: operators need consistency and scanability, not novelty.

### 3. Storefront UI: semantic token layer, customized by AI agents

Tailwind v4 CSS-first tokens in three layers:

1. primitives (colors, fonts, radii) as CSS custom properties;
2. semantic aliases (`background`, `foreground`, `primary`, `accent`, `muted`, ...) mapped onto the primitives;
3. components that consume semantic names only, never raw color values.

A theme is one block of variable overrides. The customization story: an AI coding agent opens the repo, edits the token block (and component classes where needed), and the storefront is restyled. When storefront work starts, the deliverables are: one commented token file, two or three preset theme blocks as copyable examples, and a short `DESIGN.md` documenting the token vocabulary and the restyle rules.

No runtime theme editor and no merchant-facing theme UI in this phase. Because tokens are semantic, such an editor can be bolted on later without rework.

### 4. Sequencing: backend and admin first, storefront last

The storefront starts when the backend is production level, defined as: API contracts stable, integration-tested with Vitest, authentication and error handling in place. Not edge-case perfection, because storefront work itself surfaces remaining gaps better than isolated polishing does.

Why this order: the admin is the first consumer of the API and forces it to become real (pagination, error shapes, authorization) before the storefront bakes in assumptions. The storefront then builds against contracts already proven by admin usage.

### 5. Connectivity: one domain layer, three doors

Blueprint section 3: server actions, route handlers, and (later) the AI tool registry all use the same domain services. Never duplicate business logic.

- `src/server/<capability>/` holds zod input schemas and domain functions. This is the only place business logic lives.
- Admin reads: server components call domain services in-process. No fetch layer, no per-page loading and error boilerplate.
- Internal mutations: server actions. One roundtrip returns the updated UI, then `revalidatePath` refreshes lists. Session and role checks live inside every action, because actions are POST-reachable and UI-level guards alone are not enough.
- REST: thin route handlers over the same domain services at `/api/v1/` (OpenAPI 3.1 + Zod, blueprint section 9) for mobile apps, integrations, webhooks, and other public consumers. Proven by Vitest tests that hit the handlers.
- The admin UI never calls its own REST API. Same-process HTTP adds latency and boilerplate for nothing.

### 6. Development cadence: no versions, no cuts

Work proceeds feature by feature, domain by domain, module by module. Nothing is stubbed for a later version. A feature is done when it has passed through every door, in this order:

1. Drizzle schema change in the domain file under `src/db/schema/` (one file per domain, re-exported by `index.ts`), then `bun run db:generate`, read the SQL, then `bun run db:migrate`
2. domain module in `src/server/<capability>/` (zod schemas + functions)
3. admin UI for the feature (server components + server actions)
4. REST handler for the feature (may land right after the admin UI, but belongs to the same feature)
5. Vitest integration test against the real database

The partner decides the domain build order per session; the initial order is pinned in "Phase 2 build order" below.

### 7. Medusa as reference, not source

**Framing, approved 2026-12-27: same core, better architecture.** The commerce core — entity set, relationships, state transitions, API coverage — follows Medusa's model, using the field checklists in `docs/medusa-reference-notes.md` so nothing essential is missed. The architecture is ours and stays stricter: capability-first modular monolith, one domain layer behind three doors, plain functions instead of their workflow/step compensation engine, one admin shell in-process instead of a separate SPA.

- `docs/admin-openapi.yaml` and `docs/store-openapi.yaml` (Medusa v2 specs) serve as contract reference for the REST layer and as field-coverage checklists: every field a Medusa product or order has is a prompt to check whether ours needs it too.
- The Medusa GitHub repository is read for logic inspiration when reaching cart, checkout, and order state machines. Understand the transitions, then implement them simply in `src/server/`. Do not port their workflow engine. Distilled file paths, adopt/skip lists, and per-entity field checklists live in `docs/medusa-reference-notes.md`.
- Conventions stay ours: UUID primary keys, integer minor-unit money. Medusa also prices in integer minor units; their id scheme is not adopted.

### 8. Validation: Zod everywhere

Blueprint section 9 mandates Zod. It becomes a direct dependency (currently transitive only). The same zod schema validates input for server actions and REST handlers.

## Phase 2 build order (decided 2026-12-27)

Domains land one at a time, each complete through the five cadence steps above before the next starts. The partner can reorder this list at any session boundary.

1. **Catalog** — products, variants, options, images. Field checklist: `docs/medusa-reference-notes.md`.
2. **Categories** — tree via plain `parent_id` (skip Medusa's materialized `mpath`), keep their `is_internal` storefront-hidden flag.
3. **Pricing** — per-currency price rows on the variant: one row per (variant, currency), integer minor units. No price-set, rule, or price-list machinery.
4. **Orders** — cart → checkout → order state machine. Read Medusa's cart workflows for transitions, then implement plainly in `src/server/`.

**Money scope: multi-currency, approved 2026-12-27.** The store defines its supported currencies; a price is stored per currency (one row per variant per currency, integer minor units + `currency_code`). Every money-bearing column carries a `currency_code`. No tax or discount engine until a real requirement demands one.

**Payments:** a provider interface inside the orders/payment slice with a deterministic fake adapter first — testable, no external calls. A real Razorpay adapter lands before the storefront gate. Payments are backend, so they are in scope while the backend is built, not deferred to storefront work.

## Goals

- Admin and backend delivered feature by feature, with contracts stable enough that storefront work starts without API rework.
- A storefront restyle an AI agent can complete by editing one documented token block.
- One business-logic layer, with no logic living in UI or HTTP doors.

## Non-goals and anti-goals

- No separate admin app or monorepo split; the blueprint's modular monolith stands.
- No client-side data-fetching library (react-query, SWR) for admin pages.
- No runtime theme editor or theme marketplace in this phase.
- No verbatim adoption of Medusa's schema, ids, or architecture.
- No storefront design work or final token vocabulary before backend contracts are stable.
- No partial features: nothing ships stubbed to a "later version".
- The AI tool registry (blueprint interface 3) stays out of scope until the REST layer is established.

## Constraints

- `docs/blueprint.md` is the architecture source of truth; this document loses any conflict with it.
- Next.js 16: read `node_modules/next/dist/docs/` before writing code. `cacheComponents` and `partialPrefetching` are enabled and change caching semantics.
- Tests: Vitest against the real Neon database, serial file execution (parallel runs contend and time out), 20 second timeouts, 30 seconds for the heaviest test.
- Authentication: Better Auth is already hardened (server-owned roles, no public registration). Admin users are created by CLI bootstrap until a login UI exists.
- Design work on any surface begins with `/impeccable init` (PRODUCT.md) before styling starts; no PRODUCT.md exists yet.
- Commits go to `develop`.

## What the builder can settle without asking

- Admin shell details: sidebar navigation items, active states, responsive collapse behavior.
- Which existing shadcn components fit each admin screen.
- Error, loading, and empty states per admin list and detail view, following the existing `error.tsx` patterns.
- How the OpenAPI document is produced (hand-written or generated from zod), as long as the REST contract matches the Medusa reference where fields overlap.

## What only the partner can decide

- The domain build order: which capability is built next.
- When a feature's backend is production level enough to let storefront work begin against it.
- Any deviation from this document or the blueprint.
