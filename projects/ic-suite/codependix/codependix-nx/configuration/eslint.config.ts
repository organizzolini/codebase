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
          // @swc-node/register, @swc/core: the hooks that import a workspace's TypeScript, named by string.
          // typescript: codependix-core's peer, declared so consumers install it.
          // @golevelup/ts-vitest: a devDependency used only in test files.
          // vitest: named in tsconfig "types"; this rule misreads it as a production dependency.
          ignoredDependencies: [
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "@swc-node/register",
            "@swc/core",
            "reflect-metadata",
            "typescript",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
