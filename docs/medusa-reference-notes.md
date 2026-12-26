# Medusa reference notes

Distilled from a shallow clone of `github.com/medusajs/medusa` (develop branch, 2026-12-27). Companion to `docs/development-strategy.md`: Medusa is reference material, never a source to copy — conventions stay ours (UUID ids, integer minor-unit money, in-process admin).

## Repo map

| Path | Contents |
| --- | --- |
| `packages/medusa/src/api` | Store + Admin REST routes (file-based), `middlewares.ts`, `core-flows` |
| `packages/core/core-flows` | Predefined workflows (`<domain>/workflows/`, `<domain>/steps/`) |
| `packages/modules/*` | Commerce modules (product, cart, order, pricing, customer, payment); models in `src/models/` |
| `packages/modules/providers/*` | Stripe payments, S3, SendGrid, auth providers |
| `packages/admin/dashboard` | Admin React SPA (react-router, react-query) |
| `packages/design-system/ui-preset` | Tailwind preset + CSS-var token maps |
| `integration-tests` | HTTP + module tests against real PostgreSQL |

## API backend — adopt

Path pattern: `packages/medusa/src/api/<scope>/<resource>/` (`scope` = `admin` | `store`):

- `route.ts` — thin handlers only: validate → call workflow/query → refetch → shape response. `GET` list + `POST` create; `[id]/route.ts` for single-resource verbs.
- `validators.ts` — zod schema per resource, colocated (list defaults `offset: 0, limit: 50`).
- `query-config.ts` — field selection + pagination parsed into `req.queryConfig`.
- `helpers.ts` — internal-to-API response remapping.
- `middlewares.ts` — per-resource auth (`authorize`) + body/query validation (`validateAndTransformBody/Query`), aggregated by the central `src/api/middlewares.ts` via `defineMiddlewares`.

Response envelope (adopt for `/api/v1/`):

- list → `{ <resource>s: [...], count, offset, limit }`
- single → `{ <resource>: {...} }`

ORDEX mapping: REST door = thin `src/app/api/v1/<resource>/route.ts`; zod schemas live in `src/server/<resource>/` and are shared with server actions; one auth wrapper handles session/bearer now, external credentials later (strategy decision 5).

## Admin dashboard — adopt structure, skip the data layer

Path: `packages/admin/dashboard/src/`

- Screens: `routes/<domain>/<screen>/` — list, detail, create, edit, plus sub-screens (`product-media`, `product-organization`). Maps to `(admin)/<domain>/page.tsx` + `(admin)/<domain>/[id]/page.tsx`.
- Shell: `components/layout/{shell, main-layout, settings-layout, nav-item, public-layout}`. `MainSidebar` = sticky header + nav + utility section + sticky-bottom user section. Settings uses its own two-level layout.
- Nav: one route array (icon, label, path) rendered by `NavItem`, filtered through `usePermittedNavItems` — items declare permissions and disappear for users lacking them. ORDEX: one nav config file filtered by Better Auth AC roles.
- Route-mounted drawers: `route-drawer`, `route-modal-form`, `route-focus-modal` — create/edit opens as a URL-driven drawer over the list. Good fit for a dense operator UI; adopt for list-heavy screens.
- Providers (sidebar, theme, permissions, search, i18n, feature-flag, keybinds, extension, layout-edit): skip for now.
- **Data layer: react-query + HTTP SDK — deliberately skipped.** Our admin is in-process (server components + server actions).

## Design tokens — adopt the vocabulary

Path: `packages/design-system/ui-preset/src/theme/tokens/colors.ts` (+ `plugin.ts`, `preset.ts`)

- Flat CSS-custom-property map per theme: `--bg-base`, `--bg-subtle`, `--fg-base`, `--fg-muted`, `--border-base`, `--fg-interactive`, plus component-scoped `--button-*`, `--tag-*`, `--field-*`; a Tailwind plugin maps them into utilities.
- Same architecture as our storefront three-layer plan (primitives → semantic aliases → components). Borrow the `bg` / `fg` / `border` naming families for the storefront `DESIGN.md`.

## Workflows — read-only inspiration

Path: `packages/core/core-flows/src/<domain>/{workflows,steps}/`

- `create-products.ts`: workflow = validate step → create step (`createStep(id, fn, { container })` returning `StepResponse`) → link/emit steps.
- `cart/workflows/complete-cart.ts`: checkout state logic to read when cart/order land.
- Do not port the engine (strategy decision): ORDEX keeps plain domain functions in `src/server/`.

## Entity field checklists (Phase 2 schema reference)

Extracted from `packages/modules/<module>/src/models/*.ts`. ORDEX conventions: UUID ids (not Medusa's prefixed strings), integer minor-unit money (matches Medusa's `amount`), `metadata` jsonb where it earns its place.

### product
`id, title, handle, subtitle, description, is_giftcard, status, thumbnail, weight, length, height, width, origin_country, hs_code, mid_code, material, discountable, external_id, metadata` — relations: `variants, type, tags, options, images, collection, categories`

### product-variant
`id, title, sku, barcode, ean, upc, allow_backorder, manage_inventory, hs_code, origin_country, mid_code, material, weight, length, height, width, metadata, variant_rank, thumbnail` — relations: `product, images, options`

### product-category
`id, name, description, handle, mpath, is_active, is_internal, rank, external_id, metadata` — relations: `parent_category, category_children, products`
- `mpath` = materialized-path tree; our alternative is plain `parent_id`. `is_internal` (hidden from storefront) is worth keeping.

### order
`id, display_id, region_id, customer_id, version, sales_channel_id, status, is_draft_order, email, currency_code, locale, no_notification, metadata, canceled_at` — relations: `shipping_address, billing_address, summary, items, shipping_methods, transactions, credit_lines, returns`
- `display_id` = human-readable sequential order number; `version` = edit history. Both worth adopting.

### order-item (line item)
`id, version, unit_price, compare_at_unit_price, quantity, fulfilled_quantity, delivered_quantity, shipped_quantity, return_requested_quantity, return_received_quantity, return_dismissed_quantity, written_off_quantity, metadata`

### cart
`id, region_id, customer_id, sales_channel_id, email, currency_code, locale, metadata, completed_at` — relations: `shipping_address, billing_address, items, credit_lines, shipping_methods`
- Medusa stores denormalized computed totals on the cart (`item_total, item_subtotal, item_tax_total, total, subtotal, tax_total, discount_*, gift_card_*, shipping_*`, plus `original_*` snapshots). Decision point for our cart feature: store computed totals vs compute on read.

### price
`id, title, currency_code, amount, min_quantity, max_quantity, rules_count` — relations: `price_set, price_rules, price_list`
- Medusa's price-set + rules machinery is heavy; ORDEX uses per-currency price rows (variant + `currency_code` + `amount`, multi-currency approved 2026-12-27), with `min_quantity`/`max_quantity` only when a real need appears.

### customer
`id, company_name, first_name, last_name, email, phone, has_account, metadata, created_by` — relations: `groups, addresses`

## Not copied

- Separate Vite SPA + admin-sdk + react-query HTTP roundtrips (our admin is in-process).
- Workflow/step compensation engine (plain domain functions until a real need).
- Enterprise RBAC modules (Better Auth `createAccessControl` covers us).
- i18n, feature-flag, layout-composer extension machinery.
- Medusa's prefixed string ids (we keep UUIDs).

## Refreshing this file

The shallow clone lives in the session temp directory and does not survive indefinitely. To refresh: `git clone --depth 1 https://github.com/medusajs/medusa.git <tmp>/medusa-ref`, then re-extract field lists with:

```sh
grep -E "^    [a-z_][a-zA-Z0-9_]*: model" packages/modules/<m>/src/models/<file>.ts
```
