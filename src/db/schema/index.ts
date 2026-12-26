// Single import surface for Drizzle: `import * as schema from "./schema"` and
// `drizzleAdapter(..., { schema })` both resolve here. One file per domain —
// add catalog.ts, pricing.ts, ... and re-export it below (drizzle.config.ts
// picks up schema/*.ts automatically).
export * from "./auth";
