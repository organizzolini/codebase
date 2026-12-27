import baseConfig from "../../../../../configuration/eslint.config";

export default [
  // 🛠️ Base Config
  ...baseConfig,

  // 📦 Dependency Checks
  {
    files: ["**/*.json"],
    rules: {
      "@nx/dependency-checks": [
        "error",
        {
          // processes is inlined, bringing zod.
          ignoredDependencies: [
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "reflect-metadata",
            "vitest",
            "zod",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
