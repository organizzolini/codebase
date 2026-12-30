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
          // Test devDependencies: the `testing/` harness counts as source to the build check.
          ignoredDependencies: ["@codebase/testing", "@nestjs/testing"],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
