import type { Instrumentation } from "next";

// Runs once per server instance, before it accepts requests.
// https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logger } = await import("./lib/logger");
  logger.info({ env: process.env.NODE_ENV }, "ordex server starting");
}

// Captures uncaught server errors (renders, route handlers, actions).
// `error.digest` in the browser error UI matches the digest logged here.
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  const { logger } = await import("./lib/logger");
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String(error.digest)
      : undefined;
  logger.error(
    { digest, path: request.path, method: request.method, ...context },
    error instanceof Error ? error.message : String(error),
  );
};
