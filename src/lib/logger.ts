import { pino } from "pino";

// Server-side structured logger (JSON lines on stdout). Import only from
// server code — instrumentation, route handlers, server components.
// shortcut: no request-context child loggers yet — add them with the first
// API routes (needs a request-id plumbing decision).
export const logger = pino({ name: "ordex" });
