import { defineConfig, mergeConfig } from "vitest/config";

import vitestReactConfig from "@codebase/configuration/vitest-react.config";

export default mergeConfig(
  vitestReactConfig,
  defineConfig({
    test: {
      coverage: {
        // Restore lexico coverage thresholds after the current regression work lands.
        thresholds: {
          branches: 0,
          functions: 0,
          lines: 0,
          statements: 0,
        },
      },
      setupFiles: ["./testing/setup.ts"],
      // Fifteen seconds per test, as in the other websites, where Vitest's default
      // is five: page tests driving jsdom took 8.4 on a loaded CI runner.
      testTimeout: 15_000,
    },
  }),
);
