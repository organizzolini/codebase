import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "../../../../configuration/typescript/vitest.config.ts";

export default mergeConfig(
  vitestConfig,
  defineConfig({
    test: {
      coverage: {
        /**
         * Entities as well as tests: an entity is decorators alone, whose
         * only branches are the `emitDecoratorMetadata` fallbacks the
         * compiler adds, and no test can reach them.
         */
        exclude: ["src/**/*.entities.ts", "src/**/*.test.ts"],
        include: ["src/**/*.ts"],
      },
      /**
       * Ten seconds per test, where Vitest's default is five: no test without
       * its own limit takes more than 0.7 s on a developer's machine, and a
       * loaded CI runner is about four times slower. A sweep or a search
       * names its own.
       */
      testTimeout: 10_000,
    },
  }),
);
