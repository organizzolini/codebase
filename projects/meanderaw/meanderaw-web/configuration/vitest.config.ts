import { defineConfig, mergeConfig } from "vitest/config";

import vitestReactConfig from "@codebase/configuration/vitest-react.config";

export default mergeConfig(
  vitestReactConfig,
  defineConfig({
    test: {
      setupFiles: ["./testing/setup.ts"],
      /**
       * Fifteen seconds per test, where Vitest's default is five: the route
       * tests drive jsdom menus, which a loaded CI runner slows past it.
       */
      testTimeout: 15_000,
    },
  }),
);
