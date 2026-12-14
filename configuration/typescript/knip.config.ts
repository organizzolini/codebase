import type { KnipConfig } from "knip";

const config: KnipConfig = {
  $schema: "https://unpkg.com/knip@5/schema.json",

  // Globally ignored file patterns (tests, build output, caches)
  // Each toolchain configuration named here is read by file name, not imported. codometer walks
  // upward from the directory it measures; callidescope and codependix resolve one beside each
  // project; coinagerie reads from the folder a run starts in.
  ignore: [
    "**/*.test.ts",
    "**/callidescope.config.ts",
    "**/codependix.config.ts",
    "**/codometer.config.ts",
    "**/coinagerie.config.ts",
    "notepads/**",
  ],

  // Blank constants/types/utilities files are conformance placeholders; keep them out of unused-file checks only.
  // testing/mocks.ts files are conformance placeholders for project-level test utilities (used by future tests).
  ignoreFiles: [
    "**/src/**/*.constants.ts",
    "**/src/**/*.types.ts",
    "**/src/**/*.utilities.ts",
    "**/src/graphql/generated/**",
    "**/testing/mocks.ts",
  ],

  // Binaries invoked via project.json targets or scripts, not imported in code
  ignoreBinaries: [
    "terraform", // Terraform CLI, used for infrastructure provisioning
    "helm", // Helm CLI, run by the deployment project's helm-test target
    "kubectl", // Kubernetes CLI, run by the persistence project's postgresql-sync command
    "gitleaks", // Gitleaks CLI, used for detecting hardcoded secrets
    "trivy", // Trivy CLI, used for security scanning (container images & infrastructure)
    "uv", // uv Python package manager, used in lint-staged for nbstripout
    "validate-branch-name",
  ],

  // Dependencies nothing imports, each verified live: remove one and knip
  // reports it. The list was twice this size, and the surplus had outlived
  // whatever once needed it — `configuration/typescript/fallow.config.jsonc` carries the
  // same set with the same reasons, so a finding one reports the other reports
  // too.
  ignoreDependencies: [
    // Depended on so that pnpm links its `conformetry` bin into
    // node_modules/.bin, which it does only for root dependencies. Nothing
    // imports it.
    "@conformetry/cli",
    // Depended on so that every project resolves it by package name, by walking
    // up to the root's node_modules. The imports sit in each project's config
    // files, which knip does not treat as root code.
    "@codebase/configuration",
    // Codegen resolves this plugin name from `codegen.ts`; the published
    // package on npm is `graphql-codegen-typescript-validation-schema`.
    "@graphql-codegen/typescript-validation-schema",
    "graphql-codegen-typescript-validation-schema",
    "@commitlint/config-conventional", // commitlint preset, referenced as string in extends array
    "@codebase/testing", // Imported by tests and testing/setup.ts, which knip leaves out of its scope
    "@golevelup/ts-vitest", // Conformance-scaffolded test mock utility — imported in testing/mocks.ts which is in ignoreFiles
    "@nestjs/testing", // Conformance-scaffolded test dependency — the testing package's module builder imports it for the tests, so no project file does
    "@nx/eslint-plugin", // Loaded dynamically by Nx ESLint integration
    "eslint", // Run as a binary by every project's `eslint` target, declared in nx.json
    "@nx/eslint", // Needed by the `@nx/react` generators nx.json configures with `linter: "eslint"`
    "@nx/vite", // Needed by the `@nx/react` generators nx.json configures with `bundler: "vite"`
    "@nx/vitest", // Vitest generator support beside @nx/vite; targets are declared, not inferred
    // Kept despite knip hinting it is redundant: the hint comes from a
    // full-workspace run, and the Nx target runs knip scoped to one workspace,
    // where nothing imports this.
    "@nx/js",
    // The helpers rolldown injects when it compiles decorators; the bundles of
    // `rolldown.application.config.ts` import them, and no source file does.
    "@oxc-project/runtime",
    "@nx/web", // Nx web plugin (auto-detected by Nx)
    // Declared at the root only so pnpm resolves @nestjs/core's optional peer
    // the same way for every workspace package; without it lexico-api and
    // lexico-db load two copies of @nestjs/core and DI breaks.
    "@nestjs/platform-express",
    "@semantic-release/commit-analyzer", // semantic-release plugin, referenced in release.config.cjs
    "@semantic-release/github", // semantic-release plugin
    "@semantic-release/npm", // semantic-release plugin
    "@semantic-release/release-notes-generator", // semantic-release plugin
    "@semantic-release/changelog", // semantic-release plugin
    "@semantic-release/git", // semantic-release plugin
    "@swc/helpers", // SWC runtime helpers, required by @swc-node/register for compiled TS
    "commitlint-plugin-gitmoji", // commitlint plugin, referenced as string in plugins array
    "commitlint-plugin-tense", // commitlint plugin, referenced as string in plugins array
    "markdownlint-cli2", // Markdown linter CLI, invoked via nx:run-commands in project.json
    "openwiki", // Documentation generator CLI, run as `pnpm exec openwiki` by the documentation project's refresh-documentation command
    "jscpd", // Duplicate-code detection CLI, invoked via nx:run-commands in project.json
    "stylelint-config-standard", // stylelint preset, referenced as string in extends array
    "stylelint-config-tailwindcss", // stylelint preset, referenced as string in extends array
    "stylelint", // CSS linter CLI, invoked via nx:run-commands in project.json
    "tslib", // TypeScript helper library, implicit runtime dependency for compiled TS
    // Side-by-side TypeScript 7, aliased in the catalog. The `typecheck`
    // target invokes its `tsc` binary directly; nothing imports it, and
    // typescript-eslint and @swc-node/register still require TypeScript 6.
    "typescript-7",
    "squawk-cli", // SQL linter CLI, invoked via nx:run-commands in project.json
    // Runtime dependency of the inlined @codebase/observability utility
    "pino",
    // Reached only through a runtime transport string in Pino for development-mode pretty printing, so invisible to static import analysis
    "pino-pretty",
    // Dynamically loaded by vite-plugin-dts / unplugin-dts for declaration bundling via API Extractor
    "@microsoft/api-extractor",
  ],

  // Allow exports that are only used in the same file (common for barrel re-exports)
  ignoreExportsUsedInFile: true,

  // Every project keeps its tool configuration in its `configuration` folder,
  // which none of these plugins looks in by default.
  eslint: { config: ["configuration/eslint.config.ts"] },
  // The generated files are named here too: the plugin reads them relative to
  // the configuration file, which no longer sits beside `src/`.
  "graphql-codegen": {
    config: ["configuration/codegen.ts"],
    entry: ["src/graphql/generated/**"],
  },
  postcss: { config: ["configuration/postcss.config.cjs"] },
  tailwind: { config: ["configuration/tailwind.config.cjs"] },
  vite: { config: ["configuration/vite.config.{ts,mts}"] },
  vitest: { config: ["configuration/vitest.config.ts"] },

  // identity is the GitHub profile README with no buildable code — skip analysis
  ignoreWorkspaces: ["projects/identity"],

  workspaces: {
    // Root workspace: scripts, base configs, and Nx configuration files
    ".": {
      entry: [
        "scripts/**/*.{js,mjs,ts,sh}",
        ".devcontainer/scripts/**/*.{js,mjs,ts,sh}",
        "configuration/typescript/vitest.config.ts",
        "configuration/repository/commitlint.config.ts",
        "configuration/dependencies/dependency-cruiser.cjs",
        "configuration/eslint.config.ts",
        "configuration/repository/lint-staged.config.ts",
        "configuration/lint/oxfmt.config.ts",
        "configuration/lint/oxlint.config.ts",
        "configuration/typescript/fallow.config.jsonc", // fallow static analysis config
        "configuration/lint/prettier.config.ts",
        "configuration/lint/stylelint.config.cjs",
        "configuration/dependencies/syncpack.config.cjs",
        "configuration/typescript/vite.library.config.ts",
        "configuration/repository/release.config.cjs",
        "validate-branch-name.config.cjs",
      ],
      ignore: [
        "**/*.test.ts",
        "**/*.spec.ts",
        "**/dist/**",
        "**/coverage/**",
        "projects/identity/**",
        "pnpm-workspace.yaml", // Catalog dependencies are shared across workspace; knip would flag all as unused in root
        "configuration/ic-suite/conformetry-templates/**", // Generator templates are placeholder files, not executable workspace code
        "projects/ic-suite/codometer/codometer-examples/examples/compiled/**", // Stand-in build output, committed so a target example has something to measure
        "projects/ic-suite/codometer/codometer-examples/examples/corpus/**", // Sample corpus written to be counted; uncalled and unimported by construction
        "projects/ic-suite/coinagerie/coinagerie-examples/examples/**", // Fixture projects written to be read for their words; uncalled and unimported by construction
        // Skill scripts are invoked by the skill framework, not imported in code
        "**/.agents/skills/**",
        "**/.claude/skills/**",
        ".claude/worktrees/**",
        "**/.github/skills/**",
      ],
      ignoreBinaries: [
        "view", // pnpm sub-command: `pnpm view pnpm version` in upgrade-dependencies workflow
      ],
      // Knip's Nx plugin reads the commands of a workspace's `project.json` to
      // learn which binaries its targets run. The root workspace owns the
      // `configuration` project's targets too, in a manifest-less project that
      // knip has no workspace for, so that file is named here.
      nx: {
        config: ["nx.json", "project.json", "configuration/project.json"],
      },
      project: "**/*.{js,ts,mjs,cjs}",
    },

    // affirmancy-core: the pipeline library the `affirmancy-cli` commands call.
    "projects/affirmancy/affirmancy-core": {
      // `AffirmancyThreadsService.listThreads` and `viewThread` are called by
      // the CLI's `threads` and `thread` commands, a package this workspace
      // does not import, so no member analysis inside it finds the call.
      ignoreMembers: ["listThreads", "viewThread"],
    },

    // caelundas: Node.js CLI for astronomical calendar generation
    "projects/caelundas/caelundas-cli": {
      // The data source and the migrations are read by the TypeORM command
      // line the `migration` target runs, by path rather than by import.
      entry: [
        "src/modules/database/data-source.constants.ts",
        "migrations/**/*.ts",
      ],
      ignore: [
        "output/**", // Generated calendar output files
        "testing/**", // Test fixtures and setup
      ],
      project: "src/**/*.ts",
    },

    // caelundas-api: NestJS GraphQL API
    "projects/caelundas/caelundas-api": {
      ignoreDependencies: [
        // Apollo 5's Express integration, which @nestjs/apollo resolves by
        // name at startup; without it GraphQLModule refuses to boot.
        "@as-integrations/express5",
        // Named only by testing/mocks.ts, a conformance-scaffolded placeholder
        // that knip ignores, so no import reaches it.
        "typeorm",
      ],
      project: "src/**/*.ts",
    },

    // enumerunt-db: Shared TypeORM entities, migrations, and data source
    "projects/enumerunt/enumerunt-db": {
      // The data source is read by the TypeORM command line the `migration`
      // target runs, by path rather than by import.
      entry: [
        "src/modules/database/data-source.constants.ts",
        "migrations/**/*.ts",
      ],
      ignoreDependencies: [
        // The Postgres driver TypeORM loads by name at connection time, so
        // no import reaches it.
        "pg",
      ],
      project: ["src/**/*.ts", "migrations/**/*.ts"],
    },

    // caelundas-db: Shared TypeORM entities, migration, and read model
    "projects/caelundas/caelundas-db": {
      // The data source and the migration are read by the TypeORM command
      // line the `migration` target runs, by path rather than by import.
      entry: [
        "src/index.ts",
        "src/modules/database/data-source.constants.ts",
        "migrations/**/*.ts",
      ],
      project: ["src/**/*.ts", "migrations/**/*.ts"],
    },

    // lexico: TanStack Start SSR web application.
    // The client entry and the generated route tree are named by the TanStack
    // Start plugin rather than imported, so knip is told where they are.
    "projects/lexico/lexico-web": {
      entry: ["src/client.tsx", "src/router.tsx", "src/routeTree.gen.ts"],
      ignoreDependencies: [
        "vitest", // Used by tests and Vitest config; Knip may miss it when test sources are excluded
      ],
      project: "src/**/*.{ts,tsx}",
    },

    // lexico-api: NestJS GraphQL API
    "projects/lexico/lexico-api": {
      ignoreDependencies: [
        // Apollo 5's Express integration, which @nestjs/apollo resolves by
        // name at startup; without it GraphQLModule refuses to boot.
        "@as-integrations/express5",
        // Imported only by the tests, which knip no longer reads as entries
        // now that vitest.config.ts is a package-specifier re-export.
        "@nestjs/typeorm",
        "typeorm",
      ],
      project: "src/**/*.ts",
    },

    // codometer-examples: a sample corpus and one configuration per behavior.
    // Nothing imports these; the corpus exists to be counted. Declaring the
    // entry points stops knip concluding the whole package is dead.
    "projects/ic-suite/codometer/codometer-examples": {
      entry: [
        "configuration/codometer.config.ts",
        "examples/**/*.config.ts",
        "testing/**/*.ts",
      ],
      ignore: [
        "examples/compiled/**", // Stand-in build output for the target examples
        "examples/corpus/**", // Sample corpus written to be counted; uncalled and unimported by construction
      ],
      ignoreDependencies: [
        "@swc-node/register", // Named as a string on the command line testing/codometer.ts spawns, never imported
      ],
      project: [
        "configuration/codometer.config.ts",
        "examples/**/*.ts",
        "testing/**/*.ts",
      ],
    },

    // coinagerie-examples: Fixture projects and the harness that runs the
    // coinagerie command line over them. The fixtures are read for their
    // words, never imported, so knip is told where the entry points really are.
    "projects/ic-suite/coinagerie/coinagerie-examples": {
      entry: ["configuration/codometer.config.ts", "testing/**/*.ts"],
      ignore: ["examples/**"],
      project: ["testing/**/*.ts"],
    },

    // components: Shared React component library (shadcn/ui)
    //
    // The shadcn and ReUI source is vendored: `shadcn add` writes it, and most
    // of it nothing here imports yet. Every file under it is an entry point, so
    // none reads as unused and the packages it imports still count as used.
    "projects/common/presentation": {
      entry: [
        "src/components/**/*.{ts,tsx}",
        "src/hooks/**/*.{ts,tsx}",
        "src/lib/**/*.ts",
      ],
      ignore: ["src/components/**", "src/hooks/**", "src/lib/**"],
      project: ["src/**/*.ts", "src/**/*.tsx"],
    },

    // interface: Shared GraphQL package and its command line. Each API's
    // `schema` target runs the entry file by path, never by import.
    "projects/common/interface": {
      entry: ["src/interface.main.ts", "src/interface.repl.ts"],
      // `@codebase/observability` is the logger the command line boots.
      ignoreDependencies: ["@codebase/observability"],
      project: ["src/**/*.ts", "testing/**/*.ts"],
    },

    // persistence: Shared Postgres package and its command line. The migration
    // SQL script runs by name from nx.json, and `start` and `repl` run their
    // entry files by path, so knip is told those command entry points are used.
    // Knip discovers the package exports from package.json.
    "projects/common/persistence": {
      entry: [
        "scripts/**/*.ts",
        "src/persistence.main.ts",
        "src/persistence.repl.ts",
      ],
      project: [
        "src/**/*.ts",
        "scripts/**/*.ts",
        "testing/database-testing/**/*.ts",
        "testing/postgres-container/**/*.ts",
      ],
    },

    // lexico-db: Shared TypeORM entities
    "projects/lexico/lexico-db": {
      entry: [
        "src/index.ts",
        "src/modules/database/data-source.constants.ts",
        "migrations/**/*.ts",
      ],
      ignore: [
        "src/modules/dictionary/dictionary.module.ts", // Conformance-generated module stub, not yet exported
        "src/modules/literature/literature.module.ts", // Conformance-generated module stub, not yet exported
      ],
      project: ["src/**/*.ts", "migrations/**/*.ts"],
    },

    // lexico-cli: Data ingestion CLI for the Lexico database
    "projects/lexico/lexico-cli": {
      ignore: [
        "testing/**", // Test fixtures and setup
      ],
      ignoreDependencies: [
        "@nestjs/testing", // Used by command unit tests; tests are excluded from knip project scope
        "vitest", // Knip misses vitest usage because tests are ignored
      ],
      project: "src/**/*.ts",
    },

    // meanderaw-db: Shared TypeORM entities, migrations, and data source
    "projects/meanderaw/meanderaw-db": {
      // The data source and the migrations are read by the TypeORM command
      // line the `migration` target runs, by path rather than by import.
      entry: [
        "src/index.ts",
        "src/modules/database/data-source.constants.ts",
        "migrations/**/*.ts",
      ],
      project: ["src/**/*.ts", "migrations/**/*.ts"],
    },

    // sempientor-db: Shared TypeORM entities, migrations, and data source
    "projects/sempientor/sempientor-db": {
      // The data source is read by the TypeORM command line the `migration`
      // target runs, by path rather than by import.
      entry: ["src/modules/database/data-source.constants.ts"],
      ignoreDependencies: [
        // The Postgres driver TypeORM loads by name at connection time, so
        // no import reaches it.
        "pg",
      ],
      project: ["src/**/*.ts"],
    },

    // meanderaw: Greek meander (key/fret) SVG generator CLI
    "projects/meanderaw/meanderaw-cli": {
      // The CLI, the REPL its own target runs, and the sweep's worker
      // thread — spawned by URL, so nothing imports it.
      entry: [
        "src/meanderaw-cli.main.ts",
        "src/meanderaw-cli.repl.ts",
        "src/worker.ts",
      ],
      project: "src/**/*.ts",
    },

    // meanderaw-api: NestJS GraphQL API
    "projects/meanderaw/meanderaw-api": {
      ignoreDependencies: [
        // Apollo 5's Express integration, which @nestjs/apollo resolves by
        // name at startup; without it GraphQLModule refuses to boot.
        "@as-integrations/express5",
      ],
      project: "src/**/*.ts",
    },

    // enumerunt-api: NestJS GraphQL API
    "projects/enumerunt/enumerunt-api": {
      ignoreDependencies: [
        // Apollo 5's Express integration, which @nestjs/apollo resolves by
        // name at startup; without it GraphQLModule refuses to boot.
        "@as-integrations/express5",
      ],
      project: "src/**/*.ts",
    },

    // enumerunt-cli: Command line that fills enumerunt-db. The main and the REPL are
    // entries its own targets run, so nothing imports them.
    "projects/enumerunt/enumerunt-cli": {
      entry: [
        "src/enumerunt-cli.main.ts",
        "src/enumerunt-cli.repl.ts",
      ],
      project: "src/**/*.ts",
    },

    // enumerunt-core: Pure divisor arithmetic. Its testing/ folder holds the Vitest
    // setup, which Vitest reaches by path rather than by import, so only src/ is judged.
    "projects/enumerunt/enumerunt-core": {
      project: "src/**/*.ts",
    },

    // sempientor-core: Word sense library. Its testing/ folder holds the Vitest
    // setup, which Vitest reaches by path rather than by import, so only src/ is judged.
    "projects/sempientor/sempientor-core": {
      project: "src/**/*.ts",
    },

    // sempientor-cli: Word sense command line. The REPL is the entry its own
    // target runs, so nothing imports it.
    "projects/sempientor/sempientor-cli": {
      entry: ["src/sempientor-cli.main.ts", "src/sempientor-cli.repl.ts"],
      project: "src/**/*.ts",
    },

    // meanderaw-core: Drawing stack library consumed by meanderaw-cli. Its
    // testing/ folder holds the Vitest setup and tile fixtures, which Vitest and
    // the package exports reach by path rather than by import, so only src/ is judged.
    "projects/meanderaw/meanderaw-core": {
      project: "src/**/*.ts",
    },

    // logger: Shared pino-backed NestJS LoggerService and LoggerModule
    "projects/common/observability": {
      project: ["src/**/*.ts", "testing/testing-module/**/*.ts"],
    },

    // integration: NestJS CLI tool for the Continuous Integration plumbing steps
    integration: {
      entry: ["src/integration.repl.ts"],
      project: "src/**/*.ts",
    },

    // deployment: NestJS CLI tool for the CI release steps
    deployment: {
      entry: ["src/deployment.repl.ts"],
      project: "src/**/*.ts",
    },

    // documentation: NestJS CLI tool that refreshes the repository's generated documentation
    documentation: {
      entry: ["src/documentation.main.ts", "src/documentation.repl.ts"], // Main CLI entry + the REPL its own target runs
      ignore: [
        "testing/**", // Test fixtures and setup
      ],
      project: "src/**/*.ts",
    },

    // installation: NestJS CLI tool for developer-machine setup after Node exists
    installation: {
      entry: ["src/installation.repl.ts"],
      project: "src/**/*.ts",
    },

    // callidescope packages: the call-stack linting CLI and the configuration
    // it reads.
    "projects/ic-suite/callidescope/callidescope-cli": {
      entry: ["src/callidescope-cli.repl.ts"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/callidescope/callidescope-configuration": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    // Every fixture exists to be traced, not imported, so knip reports it as unused. Declaring
    // all of `examples/` as entry points says so directly. Ignoring it instead would leave every
    // dependency looking unused, and `knip --fix` would delete them.
    "projects/ic-suite/callidescope/callidescope-examples": {
      entry: [
        "callidescope.workspace.config.ts",
        "examples/**/*.ts",
        "src/**/*.ts",
        "testing/**/*.test.ts",
      ],
      // The integration test spawns the callidescope command line through this
      // loader rather than importing it, so nothing in the module graph names
      // it. Undeclared, `knip --fix` deletes it and the test stops running.
      ignoreDependencies: ["@swc-node/register"],
      project:
        "{callidescope.workspace.config.ts,examples/**/*.ts,src/**/*.ts,testing/**/*.ts}",
    },
    "projects/ic-suite/callidescope/callidescope-trace": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/callidescope/callidescope-nx": {
      // An Nx plugin is loaded by name, never imported: the plugin entry and
      // every executor Nx resolves from `executors.json` are all roots nothing
      // in this workspace references.
      entry: ["src/index.ts", "src/executors/*/executor.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/callidescope/callidescope-output": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    // codometer packages: the measurement CLI and the configuration it reads
    "projects/ic-suite/codometer/codometer-cli": {
      entry: ["src/codometer-cli.repl.ts"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/codometer/codometer-configuration": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },

    // coinagerie packages: the vocabulary CLI, booted by its main and its repl
    "projects/ic-suite/coinagerie/coinagerie-cli": {
      entry: ["src/coinagerie-cli.repl.ts"],
      project: "src/**/*.ts",
    },

    // codependix packages: the examples package, whose `examples/` directory
    // holds subjects to be graphed and the guides rendered from them, neither of
    // which anything imports.
    "projects/ic-suite/codependix/codependix-examples": {
      entry: ["testing/render-examples.ts", "testing/**/*.test.ts"],
      ignoreDependencies: [
        // Imported by the example NestJS containers under `examples/`, which are
        // input to be graphed rather than code knip's project scope covers.
        // Booting one needs both present in this package's own node_modules.
        "@nestjs/common",
        "reflect-metadata",
      ],
      project: "testing/**/*.ts",
    },
    "projects/ic-suite/codependix/codependix-nx": {
      // An Nx plugin's executors are loaded by name from `executors.json`,
      // never imported, so each is a root nothing in this workspace
      // references. The gate spawns `@codependix/cli`'s entry under
      // `@swc-node/register`, naming both only as strings, and `@swc/core` is
      // that loader's peer — so no import names any of them.
      entry: ["src/executors/*/executor.ts"],
      ignoreDependencies: [
        "@codependix/cli",
        "@swc-node/register",
        "@swc/core",
      ],
      project: "src/**/*.ts",
    },

    // conformetry packages: NestJS service/command application scaffolds
    "projects/ic-suite/conformetry/conformetry-cli": {
      entry: ["src/conformetry-cli.repl.ts"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-core": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-configuration": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    // conformetry-examples: runnable examples of the toolchain. Their files are entry points,
    // since knip would otherwise report the whole package as unused. The fixture trees are
    // excluded because a template is not valid TypeScript until it has been rendered.
    "projects/ic-suite/conformetry/conformetry-examples": {
      entry: ["examples/*/conformetry.config.ts", "examples/*/*.ts"],
      ignore: ["examples/*/instances/**", "examples/*/templates/**"],
      project: "examples/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-generation": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-languages": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-nx": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "src/**/templates/**", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-output": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
    "projects/ic-suite/conformetry/conformetry-validation": {
      entry: ["src/index.ts"],
      ignore: ["src/**/*.test.ts", "testing/**"],
      project: "src/**/*.ts",
    },
  },
};

export default config;
