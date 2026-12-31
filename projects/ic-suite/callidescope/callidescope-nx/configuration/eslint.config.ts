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
          // ignore, jiti and semver; testing and ts-vitest serve tests; typescript is a peer
          // that consumers install; vitest is referenced via tsconfig "types", which the
          // rule misreads as production use.
          ignoredDependencies: [
            "@codebase/processes",
            "@codebase/observability",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "ignore",
            "jiti",
            "pino",
            "pino-pretty",
            "reflect-metadata",
            "typescript",
            "vitest",
            "semver",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
