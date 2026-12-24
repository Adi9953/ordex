import { afterEach, describe, expect, it } from "vitest";
import { onRequestError, register } from "./instrumentation";

describe("instrumentation", () => {
  const prevRuntime = process.env.NEXT_RUNTIME;

  afterEach(() => {
    if (prevRuntime === undefined) delete process.env.NEXT_RUNTIME;
    else process.env.NEXT_RUNTIME = prevRuntime;
  });

  it("register() logs server start without throwing", async () => {
    process.env.NEXT_RUNTIME = "nodejs";
    await expect(register()).resolves.toBeUndefined();
  });

  it("onRequestError logs an error without throwing", async () => {
    await expect(
      onRequestError(
        new Error("test error"),
        { path: "/test", method: "GET", headers: {} },
        {
          routerKind: "App Router",
          routePath: "/test",
          routeType: "render",
          renderSource: "react-server-components",
          revalidateReason: undefined,
        },
      ),
    ).resolves.toBeUndefined();
  });
});
