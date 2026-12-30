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
          // Ignored as build-time or test-only: pino rides inside observability, which Vite
          // inlined, as it does processes with its zod; typescript is core's peer; testing and
          // ts-vitest serve tests; vitest is referenced via tsconfig "types", which the rule
          // misreads as production use.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "pino",
            "pino-pretty",
            "typescript",
            "vitest",
            "zod",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
