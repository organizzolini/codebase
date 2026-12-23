import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "@codebase/configuration/vitest.config";

// Only the query bar is authored here, so only it is measured: the vendored
// shadcn and ReUI components beside it are exercised by their upstream
// projects. The lists below add to the base config's own.
export default mergeConfig(
  vitestConfig,
  defineConfig({
    // The vendored components import each other through `@/`.
    resolve: {
      alias: { "@": `${import.meta.dirname}/../src` },
    },
    test: {
      coverage: {
        exclude: [
          "src/components/examples/**",
          "src/components/reui/**",
          "src/components/ui/**",
          "src/hooks/**",
          "src/index.ts",
          "src/lib/**",
          "src/**/*.fixtures.ts",
          "src/**/*.test.ts",
          "src/**/*.test.tsx",
          "src/**/*.types.ts",
        ],
        include: ["src/components/querying/**/*.{ts,tsx}"],
      },
      environment: "jsdom",
      // Runs after the shared setup the base config lists.
      setupFiles: ["@codebase/testing/react/setup"],
      // Fifteen seconds per test, where Vitest's default is five: two
      // filter-strip tests driving jsdom menus took 5.8 and 5.9 seconds on a
      // loaded CI runner.
      testTimeout: 15_000,
    },
  }),
);
