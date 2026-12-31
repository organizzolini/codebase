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
          // @codebase/observability is bundled into the library by Vite, so it is a devDependency.
          // pino and pino-pretty back the inlined logger; pino-pretty is loaded by a runtime string.
          // zod comes with the bundled processes.
          // vitest is named in tsconfig "types" and misread as a production dependency.
          ignoredDependencies: [
            "@codebase/observability",
            "@codebase/processes",
            "@codebase/testing",
            "pino",
            "pino-pretty",
            "reflect-metadata",
            "vitest",
            "zod",
          ],
          ignoredFiles: ["{projectRoot}/configuration/**"],
        },
      ],
    },
  },
];
