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
          ignoredDependencies: [
            "@codebase/testing",
            "@golevelup/ts-vitest",
            // pg: the Postgres driver TypeORM loads; nothing imports it directly.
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
