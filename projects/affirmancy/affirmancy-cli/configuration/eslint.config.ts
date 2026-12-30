import baseConfig from "../../../../configuration/eslint.config";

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
          // pg: TypeORM resolves its driver by name at runtime, so nothing imports it.
          // Test devDependencies: the `testing/` harness counts as source to the build check.
          ignoredDependencies: [
            "@codebase/persistence",
            "@codebase/testing",
            "pg",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
