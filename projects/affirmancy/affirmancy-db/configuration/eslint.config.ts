import baseConfig from "@codebase/configuration/eslint.config";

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
          ignoredDependencies: [
            "@codebase/testing",
            "@golevelup/ts-vitest",
            // pg and typeorm: the Postgres driver and ORM the conformance
            // template declares; the schema has no entity importing them yet.
            "pg",
            "reflect-metadata",
            "typeorm",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
