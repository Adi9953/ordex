# ORDEX

**Open-source, AI-agent-first ecommerce platform** — one Next.js application for a customer storefront, an admin dashboard, and AI agents operating on the same commerce capabilities.

> Status: early scaffold. Architecture and roadmap live in [`docs/blueprint.md`](docs/blueprint.md).

## Why ORDEX

- **AI-native** — agents get typed, permission-checked tools over a shared capability layer, not raw SQL.
- **Modular monolith** — storefront, admin, and API all call the same domain services. No duplicated business logic.
- **API-first** — versioned REST (`/api/v1/`) with OpenAPI 3.1 for mobile and integrations.
- **Self-hostable** — one Next.js app plus a worker, PostgreSQL, Docker. No mandatory paid infrastructure.

## Stack

| | |
|---|---|
| Framework | Next.js App Router + React 19 + TypeScript strict |
| Database | PostgreSQL + Drizzle ORM |
| Auth | Better Auth |
| UI | Tailwind CSS v4 + shadcn/ui + Base UI |
| AI | Vercel AI SDK |
| Runtime | Bun |

## Getting started

```bash
bun install
cp .env.example .env   # set DATABASE_URL + BETTER_AUTH_SECRET
bun run db:migrate     # create tables from drizzle/0000_*.sql
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create the first admin (no public sign-up):

```bash
bun run admin:bootstrap -- --email you@example.com --name "You" --password <password>
```

| Command | Purpose |
|---|---|
| `bun run dev` | Dev server |
| `bun run build` | Production build |
| `bun run test` | Vitest (integration, needs `DATABASE_URL`) |
| `bun run lint` | ESLint |
| `bun run db:generate` / `db:migrate` | Create + apply schema migrations |

## License

AGPL-3.0 (proposed, subject to final legal review).
