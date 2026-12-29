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
          // @codebase/observability and @codebase/processes: bundled into the library by Vite, build-time devDependencies.
          // jiti, semver: runtime dependencies of the inlined processes.
          // @golevelup/ts-vitest: a devDependency used only by test files.
          // pino: runtime dependency of the inlined logger.
          // pino-pretty: loaded by runtime string in LoggerService, invisible to static analysis.
          // vitest: named in tsconfig "types"; the rule misreads it as production.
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
