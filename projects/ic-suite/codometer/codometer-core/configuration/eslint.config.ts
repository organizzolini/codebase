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
          // @codebase/observability, @codebase/processes: inlined by Vite; jiti, pino, pino-pretty and
          // semver are their runtime dependencies, pino-pretty loaded by name.
          // @golevelup/ts-vitest: used only in test files.
          // vitest: named in tsconfig "types", which the rule misreads as production.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "reflect-metadata",
            "ignore",
            "jiti",
            "pino",
            "pino-pretty",
            "vitest",
            "semver",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
