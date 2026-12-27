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
          // processes is inlined, bringing semver and zod. swc packages are named by string,
          // typescript is core's peer, and the rest serve tests.
          ignoredDependencies: [
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "@swc-node/register",
            "@swc/core",
            "reflect-metadata",
            "semver",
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
