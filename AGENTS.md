<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

Early-stage scaffold of an open-source ecommerce platform (Next.js 16, React 19, Tailwind v4, Bun).

**`docs/blueprint.md` is the architecture source of truth.** It defines the target structure — capability-first modular monolith, feature modules under `src/features/`, domain infra under `src/server/`, route groups `(store) (admin) (auth) (marketing)` (created but empty). Follow it when adding features; the current tree is still create-next-app + shadcn.

## Commands (Bun — `bun.lock` is committed, don't use npm/yarn/pnpm)

- `bun run dev` / `bun run build` / `bun run start`
- `bun run test` — Vitest integration tests; they run against the real Neon DB and clean up after themselves. Timeout is 20s on purpose (remote DB + scrypt) — don't lower it.
- `bun run lint` — **currently fails with 2 pre-existing errors** (`react-hooks/set-state-in-effect` in `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts`) plus ~94 warnings. Not caused by your change; don't "fix" them in unrelated work.
- Typecheck: `npx tsc --noEmit` — there is no `typecheck` script (`next build` also runs TS)
- Database: edit `src/db/schema/<domain>.ts` → `bun run db:generate` → `bun run db:migrate`
- Admin bootstrap: `bun run admin:bootstrap -- --email x@y.z --name "Name" --password <pw>` (creates an OWNER directly in the DB)

No CI exists yet.

## Database — schema in code, migrations for the DB

- `src/db/schema/` is the **single source of truth**, one file per domain (`auth.ts` today; add `catalog.ts`, `pricing.ts`, …), re-exported by `schema/index.ts` — the one import surface (`import * as schema from "./schema"` resolves it, `drizzle.config.ts` globs `schema/*.ts` automatically). Hand-designed per blueprint: UUID ids via `defaultRandom()`, `UserRole` enum, indexed FKs. `src/db/index.ts` exports `db` + `schema`.
- Schema changes: edit the domain file under `src/db/schema/` → `bun run db:generate` (writes `drizzle/0000_*.sql`) → `bun run db:migrate` (applies). `db:push` bypasses migration files — avoid it except throwaway experiments (blueprint requires migration-based schema management).
- `db:pull` is only for inspecting a foreign database; its output goes to `drizzle/` and is **not** the app schema.
- The Neon DB contains real data. `db:generate` diffs your schema against the last migration, `db:migrate` runs SQL — read generated SQL before applying, never blindly drop tables.
- Prisma was fully removed (`_prisma_migrations` table was dropped with the DB reset) — never reintroduce it.

## Auth (Better Auth)

- `src/lib/auth.ts`: `drizzleAdapter(db, { provider: "pg", schema })`, `generateId: "uuid"` (Postgres generates the UUIDs), **no public registration** (blueprint): `emailAndPassword.disableSignUp: true` **and** `emailOTP({ disableSignUp: true })` — the plugin option does *not* inherit from the root one; omitting it reopens signup via `/sign-in/email-otp`. Phone sign-in intentionally has no `signUpOnVerification` (existing users only). Roles are `user.additionalFields.role` with `input: false` (server-owned, never client-writable).
- Plugins: `phoneNumber` + `emailOTP` (console OTP senders that log `[ordex] …` — swap for real SMS/email providers later), `twoFactor`, `admin`, `bearer`, `openAPI`, `apiKey`, `passkey`. Admin roles come from `createAccessControl` in `auth.ts`: `OWNER`/`ADMIN` full permissions, `MANAGER` list/get/update, `STAFF` list/get, `CUSTOMER` none; `adminRoles: ["OWNER","ADMIN"]`, `defaultRole: "CUSTOMER"` (must be a valid `UserRole` enum value or user creation fails).
- Security config: `rateLimit.storage: "database"` with custom rules on `/phone-number/*` and `/email-otp/forget-password` (built-in rules already cover `/sign-in*` and email OTP send), 5-minute `session.cookieCache`, `trustedOrigins` from `BETTER_AUTH_URL`. Rate limiting only applies to HTTP requests, not `auth.api.*` calls.
- **Schema contract**: plugin tables `twoFactor`/`passkey`/`apikey`/`rateLimit` and every column name must match better-auth's field names exactly (camelCase, e.g. `credentialID`, `referenceId`) — the adapter resolves columns by name, not by convention. Source of truth: each plugin's `schema.mjs` under `node_modules`.
- No admin UI yet: create users with `bun run admin:bootstrap` (`scripts/bootstrap-admin.ts`, exports `bootstrapAdmin()` used by tests). Login pages come after the UI design system is decided.
- The catch-all handler is `src/app/api/auth/[...all]/route.ts`. A better-auth MCP server is configured in `opencode.json` — use it for Better Auth docs instead of guessing APIs (its v1.7 API is `auth.api.signInEmail`, not `signIn.email`).

## UI

- Tailwind v4 is CSS-first: there is **no** `tailwind.config` — theme tokens live in `src/app/globals.css` (`@theme inline` + CSS variables).
- shadcn style is `base-rhea` (see `components.json`); the `shadcn` CLI is a dependency for adding components. Aliases: `@/components`, `@/lib/utils` (re-exports `cn`), `@/hooks`.
- `src/components/ui/` is generated output; keep custom/shared code in `src/lib` or `src/components/shared`.

## Environment

- Only `DATABASE_URL` is required for local dev (`.env.example` exists but is gitignored by `.env*`). `BETTER_AUTH_SECRET` + `BETTER_AUTH_URL` are set in `.env` and required for production — better-auth auto-generates a throwaway secret otherwise.
- `.env` is loaded via explicit `dotenv/config` imports in `src/db/index.ts` and `drizzle.config.ts`, so scripts run outside Next.js work too.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching` — caching/prefetch semantics differ from older Next.js.
- Repo-local agent skills live in `.agents/skills/`.
