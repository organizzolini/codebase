import { defineConfig, mergeConfig } from "vitest/config";

import vitestReactConfig from "@codebase/configuration/vitest-react.config";

export default mergeConfig(
  vitestReactConfig,
  defineConfig({
    test: {
      // Twice a CI runner's cores, as a file often waits for its page to load.
      maxWorkers: 8,
      setupFiles: ["./testing/setup.ts"],
      /**
       * Fifteen seconds per test, where Vitest's default is five: the slowest
       * jsdom test takes under two seconds on a developer's machine and 7.4
       * on a cold CI runner under load, which ejected a pull request from the
       * merge queue at five.
       */
      testTimeout: 15_000,
    },
  }),
);
