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
          // processes is inlined, bringing ignore, jiti, semver and zod.
          // @golevelup/ts-vitest: a devDependency used only in test files, which
          // are outside the build dependency check's scope.
          // vitest: referenced via tsconfig "types" array; it's a devDependency and
          // the @nx/dependency-checks rule misidentifies it as a production dependency.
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
            "semver",
            "vitest",
            "zod",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
