import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "@codebase/configuration/vitest.config";

export default mergeConfig(
  vitestConfig,
  defineConfig({
    test: {
      // Two minutes per test, as affirmancy-db and persistence allow: pausing the
      // live ingest alone takes two of Vitest's default five seconds.
      testTimeout: 120_000,
    },
  }),
);
