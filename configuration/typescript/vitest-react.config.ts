import { join } from "node:path";

import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "./vitest.config.ts";

const projectsRoot = join(import.meta.dirname, "../../projects");

// Not merged with `vite.config.mts`: the TanStack Start plugin lazy-splits
// route components, which a test would have to suspend on. Server function
// files are excluded from coverage because `createServerFn` only runs inside
// Start; their logic is tested in each module's `.utilities.ts`.
const vitestReactConfig = mergeConfig(
  vitestConfig,
  defineConfig({
    // The vendored components import each other through `@/`.
    resolve: {
      alias: { "@": join(projectsRoot, "common/presentation/src") },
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
      // Unit tests share a module registry per worker; all others are isolated.
      // Vitest concatenates `include` arrays when it merges a project over the
      // root, so each project excludes the other's files instead.
      projects: [
        {
          extends: true,
          test: {
            exclude: ["**/!(*.unit).test.{js,jsx,ts,tsx}"],
            isolate: false,
            name: "unit",
          },
        },
        {
          extends: true,
          test: {
            exclude: ["**/*.unit.test.{js,jsx,ts,tsx}"],
            name: "integration",
          },
        },
      ],
      // Listed, not imported by an application: Vitest re-runs a listed file
      // for every test file. An application's own setup runs after it.
      setupFiles: [join(projectsRoot, "common/testing/src/react-setup.ts")],
    },
  }),
);

export default vitestReactConfig;
