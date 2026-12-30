import type { CodometerConfiguration } from "@codometer/interface";

type ChangeType = NonNullable<
  CodometerConfiguration["changes"]
>["types"][number];

// 🙈 Left Out

/** Prose, generated files, lockfiles, spelling dictionaries, and tests. */
const IGNORED = [
  "**/*.md",
  // `**` never enters a dot folder, so those are named.
  ".*/**/*.md",
  // Screenshots. By kind, so a source module named `documentation` keeps its code.
  "**/documentation/**/*.{gif,jpg,jpeg,png,svg,webp}",
  // Written by OpenWiki; `**` never enters its dot files.
  "documentation/openwiki/.*",
  "documentation/openwiki/.claims/**",
  // Written by a `graphql-schema` target, and by the examples' own runs.
  "**/schema.gql",
  "**/*-examples/output/**",
  "**/generated/**",
  "**/*.gen.ts",
  "pnpm-lock.yaml",
  "**/uv.lock",
  "skills-lock.json",
  "configuration/lint/.cspell/**",
  "**/*.test.*",
  // Test folders, sparing the `src`, `configuration` and manifests of a project
  // named `testing`, and a source module under `modules`.
  "**/!(modules|components)/testing/!(src|configuration|project.json|package.json)",
  "**/!(modules|components)/testing/!(src|configuration)/**",
  "**/tests/**",
  "**/.gitkeep",
];

/** Examples and vendored code, which no structure type lists. */
const NOT_SOURCE = [
  "**/*-examples/examples/**",
  "projects/common/presentation/src/components/{examples,reui,ui}/**",
  "projects/common/presentation/src/{hooks,lib}/**",
];

// 🔣 Selectors

/** A method of a resolver marked with one decorator. */
const methodMarked = (decorator: string): string =>
  `MethodDefinition:has(> Decorator[expression.callee.name='${decorator}'])`;

/** The `name` option of the item's own decorator, never a parameter's. */
const decoratorName = (decorator: string): string =>
  `Decorator[expression.callee.name=${decorator}] > CallExpression > ObjectExpression > Property[key.name='name'] > Literal.value`;

/** Decorators that declare a GraphQL type. */
const GRAPHQL_TYPE_DECORATOR =
  "/^(ObjectType|InputType|ArgsType|ArgumentsType|InterfaceType)$/";

/** A call declaring a file route or the root route. */
const ROUTE_CALL = "CallExpression[callee.name=/^create(File|Root)Route/]";

// ⚙️ Configuration

/** Types of file that configure the repository, in rank order. */
const configurationTypes: ChangeType[] = [
  {
    countsIgnored: true,
    emoji: "🤖",
    files: [
      "**/AGENTS.md",
      ".github/copilot-instructions.md",
      ".github/instructions/**",
      // The tools every agent is given.
      ".mcp.json",
    ],
    label: "Agent instruction",
    plural: "Agent instructions",
  },
  {
    countsIgnored: true,
    emoji: "🎓",
    folders: [".agents/skills/*", "**/*-agents/skills/*"],
    label: "Skill",
    plural: "Skills",
  },
  {
    emoji: "🪤",
    files: [
      "configuration/repository/.husky/*",
      ".github/hooks/*",
      ".claude/settings.json",
    ],
    label: "Git or agent hook",
    plural: "Git or agent hooks",
  },
  {
    countsIgnored: true,
    emoji: "🛡️",
    files: [
      ".github/{CODEOWNERS,dependabot.yml,zizmor.yml,actionlint.yaml,codecov.yml}",
      ".github/ISSUE_TEMPLATE/*",
      ".github/PULL_REQUEST_TEMPLATE.md",
      "configuration/repository/*",
      "configuration/security/*",
      "configuration/security/.*",
      "validate-branch-name.config.cjs",
      ".gitattributes",
      ".gitmodules",
    ],
    label: "Repository rule",
    plural: "Repository rules",
  },
  {
    countsIgnored: true,
    emoji: "👔",
    folders: "configuration/ic-suite/conformetry-templates/*",
    label: "Conformetry template",
    plural: "Conformetry templates",
  },
  {
    emoji: "🧹",
    files: [
      "**/{eslint,oxlint,oxfmt,prettier,stylelint}.config.*",
      "configuration/lint/*",
      "configuration/lint/.*ignore",
      "configuration/python/{squawk.toml,vulture_whitelist.py}",
      ".sqlfluffignore",
      "configuration/python/.sqlfluffignore",
      "configuration/repository/.shellcheck.rc",
      "**/.tflint.hcl",
      ".editorconfig",
    ],
    label: "Lint configuration",
    plural: "Lint configurations",
  },
  {
    emoji: "🔷",
    files: [
      "**/tsconfig*.json",
      "**/{knip,jscpd}.config.*",
      "configuration/dependencies/*",
      "configuration/typescript/types/**",
      "configuration/typescript/fallow.config.jsonc",
    ],
    label: "TypeScript configuration",
    plural: "TypeScript configurations",
  },
  {
    emoji: "⚡",
    files: ["**/{vite,vitest,rolldown}*.config.*", "**/codegen.ts"],
    label: "Build and test configuration",
    plural: "Build and test configurations",
  },
  {
    emoji: "🎨",
    files: "**/{tailwind,postcss}.config.*",
    label: "Styling configuration",
    plural: "Styling configurations",
  },
  {
    emoji: "📏",
    files: [
      "**/{callidescope,codependix,codometer,coinagerie,conformetry}*.config.ts",
      "configuration/ic-suite/.*ignore",
    ],
    label: "IC-Suite configuration",
    plural: "IC-Suite configurations",
  },
  {
    emoji: "🚦",
    files: ".github/{workflows,actions}/**",
    label: "GitHub workflow",
    plural: "GitHub workflows",
  },
  {
    emoji: "🐋",
    files: [
      "**/project.json",
      "nx.json",
      "**/{executors,generators}.json",
      ".nxignore",
    ],
    label: "Nx configuration",
    plural: "Nx configurations",
  },
  {
    emoji: "📥",
    // `.nvmrc` pins the runtime, as a manifest's `engines` does.
    files: [
      "**/package.json",
      "pnpm-workspace.yaml",
      "**/pyproject.toml",
      ".nvmrc",
    ],
    label: "Package manifest",
    plural: "Package manifests",
  },
  {
    emoji: "🩹",
    files: "patches/*",
    label: "Dependency patch",
    plural: "Dependency patches",
  },
  {
    emoji: "🔑",
    files: "**/.env.default",
    label: "Environment default",
    plural: "Environment defaults",
  },
];

// 🏛️ Structure

/** Types of thing the code declares, in rank order. */
const structureTypes: ChangeType[] = [
  {
    // An edit inside a project is listed by what it edited instead.
    changes: ["created", "deleted", "moved"],
    emoji: "📦",
    extent: "folder",
    files: "**/project.json",
    label: "Project",
    name: { from: "folder" },
    plural: "Projects",
  },
  {
    emoji: "🗄️",
    files: "**/*.entities.ts",
    label: "TypeORM entity",
    name: { trimSuffix: "Entity" },
    plural: "TypeORM entities",
    selector:
      "ClassDeclaration:has(> Decorator[expression.callee.name=/^(View)?Entity$/])",
  },
  {
    emoji: "🚚",
    extent: "stem",
    files: "**/migrations/*-migration.ts",
    label: "Database migration",
    plural: "Database migrations",
  },
  {
    emoji: "🏗️",
    files: "**/*.tf",
    label: "Terraform resource",
    plural: "Terraform resources",
    selector: "Block[kind='resource']",
  },
  {
    emoji: "🔎",
    files: "**/*.resolver.ts",
    label: "GraphQL query",
    name: { selectors: [decoratorName("'Query'")] },
    plural: "GraphQL queries",
    selector: methodMarked("Query"),
  },
  {
    emoji: "✏️",
    files: "**/*.resolver.ts",
    label: "GraphQL mutation",
    name: { selectors: [decoratorName("'Mutation'")] },
    plural: "GraphQL mutations",
    selector: methodMarked("Mutation"),
  },
  {
    emoji: "🪢",
    files: "**/*.resolver.ts",
    label: "GraphQL field resolver",
    name: {
      prefix:
        "Decorator[expression.callee.name='Resolver'] ArrowFunctionExpression > Identifier.body",
      selectors: [decoratorName("'ResolveField'")],
    },
    plural: "GraphQL field resolvers",
    selector: methodMarked("ResolveField"),
  },
  {
    emoji: "🔗",
    files: "**/src/**/*.ts",
    label: "GraphQL entity",
    name: {
      selectors: [
        `Decorator[expression.callee.name=${GRAPHQL_TYPE_DECORATOR}] > CallExpression > Literal.arguments:first-child`,
        "CallExpression[callee.name='registerEnumType'] > ObjectExpression > Property[key.name='name'] > Literal.value",
        "CallExpression[callee.name='registerEnumType'] > Identifier.arguments:first-child",
      ],
    },
    plural: "GraphQL entities",
    selector: `ClassDeclaration:has(> Decorator[expression.callee.name=${GRAPHQL_TYPE_DECORATOR}]), CallExpression[callee.name='registerEnumType']`,
  },
  {
    emoji: "🧭",
    extent: "file",
    files: "**/src/routes/**/*.tsx",
    label: "TanStack route",
    // The root route names no path, so it is named by its file.
    name: { from: "file", selectors: [`${ROUTE_CALL} > Literal`] },
    plural: "TanStack routes",
    selector: ROUTE_CALL,
  },
  {
    emoji: "📡",
    files: "**/src/**/*.{ts,tsx}",
    label: "TanStack function",
    plural: "TanStack functions",
    // Both names: it is imported under an alias here.
    selector:
      "VariableDeclarator:has(CallExpression[callee.name=/^createServerF(n|unction)$/])",
  },
  {
    emoji: "⌨️",
    extent: "file",
    files: "**/*.command.ts",
    label: "CLI command",
    name: { selectors: [decoratorName("/^(Sub)?Command$/")] },
    plural: "CLI commands",
    selector:
      "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Sub)?Command$/])",
  },
  {
    emoji: "🧱",
    extent: "folder",
    files: "**/*.module.ts",
    label: "NestJS module",
    name: { from: "file", trimSuffix: ".module.ts" },
    plural: "NestJS modules",
    selector:
      "ClassDeclaration:has(> Decorator[expression.callee.name='Module'])",
  },
  {
    emoji: "⚙️",
    folders: "**/src/executors/*",
    label: "Nx executor",
    plural: "Nx executors",
  },
  {
    emoji: "🧩",
    extent: "folder",
    files: "**/components/**/*.tsx",
    label: "React component",
    plural: "React components",
    selector:
      "Program > ExportNamedDeclaration > FunctionDeclaration[id.name=/^[A-Z]/]",
  },
  {
    emoji: "🪝",
    extent: "folder",
    files: "**/hooks/**/use-*.{ts,tsx}",
    label: "React hook",
    plural: "React hooks",
    selector:
      "Program > ExportNamedDeclaration > FunctionDeclaration[id.name=/^use[A-Z]/]",
  },
  {
    emoji: "⎈",
    extent: "file",
    files: ["**/helm/**", "**/helm-values*.yaml"],
    label: "Helm file",
    plural: "Helm files",
  },
  {
    emoji: "🐳",
    extent: "file",
    files: [
      "**/{*.,}Dockerfile",
      "**/docker-compose*.yml",
      "**/.dockerignore",
      ".devcontainer/**",
    ],
    label: "Docker file",
    plural: "Docker files",
  },
];

// 🔀 Changes

/** What a pull request's Codometer comment lists. */
export const codometerChanges = {
  ignore: IGNORED,
  projects: {
    configuration: "configuration/codometer.config.ts",
    // A folder named with braces is a template's placeholder, not a project.
    marker: "**/!(*[{]*)/project.json",
  },
  types: [
    ...configurationTypes,
    ...structureTypes.map((type) => ({ ...type, exclude: NOT_SOURCE })),
  ],
} satisfies NonNullable<CodometerConfiguration["changes"]>;
