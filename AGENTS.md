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
- `bun run lint` — **currently fails with 2 pre-existing errors** (`react-hooks/set-state-in-effect` in `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts`) plus ~94 warnings. Not caused by your change; don't "fix" them in unrelated work.
- Typecheck: `npx tsc --noEmit` — there is no `typecheck` script (`next build` also runs TS)
- Database: `bun run db:pull` / `db:push` / `db:generate`

No tests and no CI exist yet (blueprint mandates Vitest + Playwright later — don't invent test commands).

## Database — DB-first, not schema-first

- The Drizzle schema is **generated from the live Neon database**: `bun run db:pull` rewrites `drizzle/schema.ts` and `drizzle/relations.ts`. Never hand-edit those two files — change the DB, then pull.
- `drizzle.config.ts`: `schema` → `./drizzle/schema.ts`, `out` → `./drizzle`, so schema, relations and SQL migrations sit side by side in `drizzle/`.
- `src/db/index.ts` imports from `../../drizzle/` and exports `db` plus `schema` (tables + relations; better-auth needs the merged object).
- The DB contains real data. `db:push` diffs against it — always read the diff and never casually confirm destructive changes.
- `_prisma_migrations` table still exists in the DB as a leftover. Prisma was fully removed: never reintroduce it.

## Auth (Better Auth)

- `src/lib/auth.ts` uses `drizzleAdapter(db, { provider: "pg", schema })`; the catch-all handler is `src/app/api/auth/[...all]/route.ts`.
- A better-auth MCP server is configured in `opencode.json` — use it for Better Auth docs instead of guessing APIs.
- `user`/`session`/`account`/`verification` tables come from the DB pull (the `user` table has an extra `role` enum column).

## UI

- Tailwind v4 is CSS-first: there is **no** `tailwind.config` — theme tokens live in `src/app/globals.css` (`@theme inline` + CSS variables).
- shadcn style is `base-rhea` (see `components.json`); the `shadcn` CLI is a dependency for adding components. Aliases: `@/components`, `@/lib/utils` (re-exports `cn`), `@/hooks`.
- `src/components/ui/` is generated output; keep custom/shared code in `src/lib` or `src/components/shared`.

## Environment

- Only `DATABASE_URL` is required (`.env.example` exists but is gitignored by `.env*`).
- `.env` is loaded via explicit `dotenv/config` imports in `src/db/index.ts` and `drizzle.config.ts`, so scripts run outside Next.js work too.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching` — caching/prefetch semantics differ from older Next.js.
- Repo-local agent skills live in `.agents/skills/`.
