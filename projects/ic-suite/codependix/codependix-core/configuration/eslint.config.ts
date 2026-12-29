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
          // @codebase/observability, @codebase/processes: inlined into the bundled output.
          // semver: a runtime dependency of the inlined processes package.
          // @golevelup/ts-vitest: a devDependency used only in test files.
          // pino, pino-pretty: runtime dependencies of the inlined observability package;
          // pino-pretty is loaded by runtime string.
          // typescript: the peer of @codependix/input.
          // vitest: named in tsconfig "types"; this rule misreads it as a production dependency.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "@golevelup/ts-vitest",
            "pino",
            "pino-pretty",
            "reflect-metadata",
            "semver",
            "typescript",
            "vitest",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },

  // 🚧 Nx Containment
  {
    files: ["**/*.ts"],
    ignores: ["src/modules/neighborhood/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              // Only the `neighborhood` module owns Nx. Everything
              // else needs is already on `NxProject`, and a whole graph travels as
              // the opaque `NxProjectGraph` — reaching for `@nx/devkit` here
              // is how tag reading leaked into four packages before.
              message:
                "Import NxProject or NxProjectGraph from the neighborhood module instead — only it may depend on Nx.",
              name: "@nx/devkit",
            },
          ],
        },
      ],
    },
  },
];
