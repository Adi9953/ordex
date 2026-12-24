import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    pool: "forks",
    // integration tests hit a remote Neon DB (TLS connect + scrypt hashing)
    testTimeout: 20_000,
    hookTimeout: 20_000,
    // files share one remote DB — parallel runs contend and blow timeouts
    fileParallelism: false,
  },
});
