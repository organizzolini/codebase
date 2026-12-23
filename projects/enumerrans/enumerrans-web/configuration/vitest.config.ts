import { defineConfig, mergeConfig } from "vitest/config";

import vitestReactConfig from "@codebase/configuration/vitest-react.config";

export default mergeConfig(
  vitestReactConfig,
  defineConfig({
    test: {
      setupFiles: ["./testing/setup.ts"],
      // Fifteen seconds per test, where Vitest's default is five: a page test
      // driving jsdom menus took 5.9 seconds on a loaded CI runner.
      testTimeout: 15_000,
    },
  }),
);
