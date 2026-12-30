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
          // @codebase/testing: devDependency the test helpers in testing/ use.
          // @golevelup/ts-vitest: devDependency used only by test files.
          // pg: TypeORM's driver, resolved by name at runtime, so nothing imports it.
          // vitest: named in tsconfig "types", which the rule misreads.
          ignoredDependencies: [
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "pg",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
