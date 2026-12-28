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
          // processes is inlined, bringing ignore and zod.
          ignoredDependencies: [
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "ignore",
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
