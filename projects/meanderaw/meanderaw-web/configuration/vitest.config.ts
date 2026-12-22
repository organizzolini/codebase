import { defineConfig, mergeConfig } from "vitest/config";

import vitestReactConfig from "@codebase/configuration/vitest-react.config";

export default mergeConfig(
  vitestReactConfig,
  defineConfig({
    test: {
      setupFiles: ["./testing/setup.ts"],
      /**
       * Fifteen seconds per test, where Vitest's default is five: the gallery
       * filter tests drive jsdom menus, and a CI runner under load has timed
       * three of them out at five seconds.
       */
      testTimeout: 15_000,
    },
  }),
);
