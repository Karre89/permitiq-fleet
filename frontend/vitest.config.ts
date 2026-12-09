import path from "node:path";
import { defineConfig } from "vitest/config";

// Unit tests for pure logic (lib/**). No DOM, no network, no database.
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
});
