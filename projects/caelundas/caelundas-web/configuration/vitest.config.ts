import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "@codebase/configuration/vitest.config";

// Not merged with `vite.config.mts`: the TanStack Start plugin lazy-splits
// route components, which a test would have to suspend on. Server function
// files are excluded from coverage because `createServerFn` only runs inside
// Start; their logic is tested in each module's `.utilities.ts`.
export default mergeConfig(
  vitestConfig,
  defineConfig({
    // The vendored components import each other through `@/`.
    resolve: {
      alias: {
        "@": `${import.meta.dirname}/../../../common/presentation/src`,
      },
    },
    test: {
      coverage: {
        exclude: [
          "src/**/*.test.ts",
          "src/**/*.test.tsx",
          "src/**/*.functions.ts",
          "src/graphql/generated/**",
          "src/client.tsx",
          "src/routeTree.gen.ts",
          "src/router.tsx",
          "src/routes/__root.tsx",
        ],
        include: ["src/**/*.ts", "src/**/*.tsx"],
      },
      environment: "jsdom",
      // Run after the shared setup the base config lists. Vitest re-evaluates
      // each listed file for every test file, but not what a file imports, so
      // the React setup is listed too, or its cleanup would run for one file.
      setupFiles: ["./testing/setup.ts", "@codebase/testing/react/setup"],
      /**
       * Fifteen seconds per test, where Vitest's default is five: the slowest
       * jsdom test takes under two seconds on a developer's machine and 7.4
       * on a cold CI runner under load, which ejected a pull request from the
       * merge queue at five.
       */
      testTimeout: 15_000,
      // Unit tests share one module registry per worker; integration tests stay isolated.
      // Vitest concatenates `include` arrays when it merges a project over the
      // root, so the unit project excludes the integration files rather than
      // narrowing `include`.
      projects: [
        {
          extends: true,
          test: {
            exclude: ["**/*.integration.test.{ts,tsx}"],
            isolate: false,
            name: "unit",
          },
        },
        {
          extends: true,
          test: {
            exclude: ["**/*.unit.test.{ts,tsx}"],
            name: "integration",
          },
        },
      ],
    },
  }),
);
