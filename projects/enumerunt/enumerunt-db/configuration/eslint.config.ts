import baseConfig from "@codebase/configuration/eslint.config";

export default [
  // 🛠️ Base Config
  ...baseConfig,

  // 🙈 Ignores
  { ignores: ["migrations/**"] },

  // 📦 Dependency Checks
  {
    files: ["**/*.json"],
    rules: {
      "@nx/dependency-checks": [
        "error",
        {
          // pg: the driver TypeORM loads by name for its Postgres connection.
          ignoredDependencies: [
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "pg",
            "reflect-metadata",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
