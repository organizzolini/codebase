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
          // @codebase/observability: bundled into the build by Vite.
          // @codebase/processes: bundled too, bringing zod, which this package imports.
          // @golevelup/ts-vitest: test-only devDependency.
          // pino: runtime dependency of the bundled observability.
          // pino-pretty: runtime transport, named only in configuration.
          // vitest: named in tsconfig "types"; the rule misreads it as production.
          // @codebase/testing: test-only devDependency.
          // reflect-metadata: Nest decorators need it at runtime.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "ignore",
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
