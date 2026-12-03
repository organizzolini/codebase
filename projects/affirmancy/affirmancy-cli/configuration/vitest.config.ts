import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "../../../../configuration/typescript/vitest.config.ts";

export default mergeConfig(
  vitestConfig,
  defineConfig({
    test: {
      coverage: {
        exclude: ["src/**/*.test.ts"],
        include: ["src/**/*.ts"],
      },
      /**
       * Two minutes per `beforeAll` and per test, where the shared defaults are
       * ten seconds and five: the integration tests pull and boot a Postgres 18
       * image, run the project's migrations, and seed the whole database, which
       * takes longer than the defaults on a loaded runner.
       */
      hookTimeout: 120_000,
      testTimeout: 120_000,
    },
  }),
);
