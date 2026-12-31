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
          // @codebase/observability, @codebase/processes: inlined by Vite; pino and pino-pretty are
          // their runtime dependencies, and zod, which this package imports.
          // @codebase/testing, @golevelup/ts-vitest: used only in test files.
          // reflect-metadata: Nest decorators need it at runtime.
          // vitest: named in tsconfig "types", which the rule misreads as production.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "jiti",
            "pino",
            "pino-pretty",
            "reflect-metadata",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
