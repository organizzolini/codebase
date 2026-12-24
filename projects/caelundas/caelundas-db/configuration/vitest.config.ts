import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "@codebase/configuration/vitest.config";

export default mergeConfig(
  vitestConfig,
  defineConfig({
    test: {
      coverage: {
        exclude: [
          "src/**/*.test.ts",
          "src/**/*.entities.ts",
          "src/**/*.constants.ts",
          "src/**/*.module.ts",
          "src/**/*.types.ts",
        ],
        include: ["src/**/*.ts"],
      },
      // Two minutes per test, as enumerrans-db allows: pausing the live ingest
      // alone takes two of Vitest's default five seconds.
      testTimeout: 120_000,
    },
  }),
);
