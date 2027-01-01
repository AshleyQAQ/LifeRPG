import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    // Avoid one jsdom process per CPU exhausting memory on development laptops.
    maxWorkers: 4,
    setupFiles: ["./src/test/setup.ts"],
  },
});
