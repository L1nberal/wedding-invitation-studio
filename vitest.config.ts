import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // .agents/ holds installed agent skills; their node:test files are not vitest suites.
    exclude: [...configDefaults.exclude, ".agents/**"],
  },
});
