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
cp .env.example .env   # set DATABASE_URL
bun run db:push        # create tables in your database
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Purpose |
|---|---|
| `bun run dev` | Dev server |
| `bun run build` | Production build |
| `bun run lint` | ESLint |
| `bun run db:push` / `db:pull` / `db:generate` | Drizzle schema sync |

## License

AGPL-3.0 (proposed, subject to final legal review).
