import { defineConfig, mergeConfig } from "vitest/config";

import vitestConfig from "@codebase/configuration/vitest.config";

export default mergeConfig(
  vitestConfig,
  defineConfig({
    test: {
      coverage: {
        exclude: [
          "src/**/*.entities.ts",
          "src/**/testing/**/*.ts",
          "src/**/*.constants.ts",
          "src/**/*.types.ts",
          "src/**/*.module.ts",
          "src/**/InflectionDeclension.ts",
        ],
        include: ["src/**/!(*.test).ts"],
      },
      restoreMocks: true,
    },
  }),
);
