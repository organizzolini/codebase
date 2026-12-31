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
          // Build-time or test-only: Vite inlined observability, with pino, and processes, with
          // semver; testing and ts-vitest serve tests; only the test setup imports reflect-metadata,
          // needed at runtime; tsconfig "types" names vitest, which the rule misreads as production use.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "pino",
            "pino-pretty",
            "reflect-metadata",
            "semver",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
