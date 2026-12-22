import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve("."),
      // Only meaningful inside the Next.js bundler.
      "server-only": path.resolve("tests/empty.ts"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: "tests/database.ts",
    setupFiles: "tests/setup.ts",
    hookTimeout: 60_000,
    testTimeout: 20_000,
  },
});
