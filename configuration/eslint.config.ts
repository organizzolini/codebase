// The plugin ships no types, and this file is typechecked inside every project
// that imports it by package name, so the declaration travels with the file
// rather than being mapped in each project's tsconfig `paths`.
/// <reference path="./typescript/types/eslint-plugin-better-max-params/index.d.ts" />

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import eslintReact from "@eslint-react/eslint-plugin";
import eslint from "@eslint/js";
import markdown from "@eslint/markdown";
import nxPlugin from "@nx/eslint-plugin";
import vitestPlugin from "@vitest/eslint-plugin";
import eslintConfigPrettier from "eslint-config-prettier";
import betterMaxParamsPlugin from "eslint-plugin-better-max-params";
import importPlugin from "eslint-plugin-import-x";
import jsdocPlugin from "eslint-plugin-jsdoc";
import jsoncPlugin from "eslint-plugin-jsonc";
import jsxA11yPlugin from "eslint-plugin-jsx-a11y";
import perfectionistPlugin from "eslint-plugin-perfectionist";
import {
  projectStructureParser,
  projectStructurePlugin,
} from "eslint-plugin-project-structure";
import tsdocPlugin from "eslint-plugin-tsdoc";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import eslintPluginYml from "eslint-plugin-yml";
import tseslint from "typescript-eslint";

import { conventionalLogMessagePlugin } from "@codebase/observability/eslint";
import { noEnumPlugin } from "@codebase/observability/eslint/no-enum";

import type { ConfigWithExtends } from "typescript-eslint";

const folderStructureRule = projectStructurePlugin.rules["folder-structure"];

/**
 * Read once here: given a path instead, `folder-structure` parses the file
 * again for every file it judges.
 */
const FOLDER_STRUCTURE = JSON.parse(
  fs.readFileSync(
    new URL("lint/codebase-structure.json", import.meta.url),
    "utf8",
  ),
) as Record<string, unknown>;

/** `folder-structure` rebound to markdown, binding mdast's `root` not `Program`. */
const markdownStructurePlugin = {
  rules: {
    "folder-structure": {
      ...folderStructureRule,
      create: (context: Parameters<typeof folderStructureRule.create>[0]) => {
        const { Program: judgePath } = folderStructureRule.create(context);

        return judgePath === undefined ? {} : { root: judgePath };
      },
    },
  },
};

const tsconfigRootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

/**
 * The absolute root of every project whose `project.json` carries all of `tags`.
 * A new project is covered as soon as it is tagged.
 */
function findProjectRoots(tags: readonly string[]): string[] {
  return fs
    .globSync("projects/**/project.json", {
      cwd: tsconfigRootDir,
      exclude: (file) => String(file).includes("node_modules"),
    })
    .filter((file) => {
      const project = JSON.parse(
        fs.readFileSync(path.join(tsconfigRootDir, file), "utf8"),
      ) as { tags?: string[] };

      return tags.every((tag) => project.tags?.includes(tag) === true);
    })
    .map((file) => path.join(tsconfigRootDir, path.dirname(file)));
}

/** Banned syntax for source files; overriding blocks must spread it. */
const RESTRICTED_SYNTAX = [
  {
    message:
      "for..in iterates over the prototype chain. Use Object.{keys,values,entries} instead.",
    selector: "ForInStatement",
  },
  {
    message:
      "Labels create confusing control flow. Use named functions or early returns instead.",
    selector: "LabeledStatement",
  },
  {
    message: "'with' is disallowed in strict mode.",
    selector: "WithStatement",
  },
];

/** Every React application, by its project tags. */
const WEB_APPLICATION_ROOTS = findProjectRoots([
  "framework:react",
  "type:application",
]);

/** Allowed `src/` file kinds; other `.ts` and `.tsx` files fail. */
const WEB_APPLICATION_FILE_KINDS = [
  "**/*.constants.ts",
  "**/*.schemas.ts",
  "**/*.test.ts",
  "**/*.test.tsx",
  "**/*.types.ts",
  "**/*.utilities.ts",
  "**/*.worker.ts",
  "src/client.tsx",
  "src/components/**/*.tsx",
  "src/components/**/hooks/**/use-*.ts",
  "src/modules/*/*.functions.ts",
  "src/routeTree.gen.ts",
  "src/router.tsx",
  "src/routes/**/*.tsx",
];

/** Hook siblings: share the `use-` prefix, but not the shape. */
const HOOK_SIBLING_FILES = [
  "**/*.constants.ts",
  "**/*.schemas.ts",
  "**/*.test.ts",
  "**/*.types.ts",
  "**/*.utilities.ts",
];

/** Web app size limits; complexity is a hard error. */
const WEB_APPLICATION_LIMITS: NonNullable<ConfigWithExtends["rules"]> = {
  "better-max-params/better-max-params": [
    "error",
    { constructor: 12, func: 3 },
  ],
  complexity: ["error", { max: 8 }],
  "max-depth": ["error", { max: 4 }],
  "max-lines": ["error", { max: 512 }],
  "max-lines-per-function": ["error", { max: 128 }],
  "max-nested-callbacks": ["error", { max: 3 }],
  "max-statements": ["error", { max: 16 }],
};

/**
 * The file-shape blocks for one web application, rooted at `basePath` so the
 * same globs match whether ESLint runs from the workspace or the project.
 */
function defineWebApplicationFileShape(basePath: string): ConfigWithExtends[] {
  return [
    {
      basePath,
      files: ["src/**/*.ts", "src/**/*.tsx"],
      ignores: ["**/*.test.ts", "**/*.test.tsx", "src/routeTree.gen.ts"],
      rules: WEB_APPLICATION_LIMITS,
    },
    {
      basePath,
      files: ["src/**/*.ts", "src/**/*.tsx"],
      ignores: WEB_APPLICATION_FILE_KINDS,
      rules: {
        "no-restricted-syntax": [
          "error",
          ...RESTRICTED_SYNTAX,
          {
            message:
              "This file fits no kind a web application allows. Put it in the component or hook folder it belongs to, src/components/<name>/, or its hooks/use-<name>/, named *.types.ts, *.constants.ts, *.utilities.ts, or *.schemas.ts.",
            selector: "Program",
          },
        ],
      },
    },
    {
      basePath,
      files: ["src/components/**/*.tsx"],
      ignores: ["**/*.test.tsx"],
      rules: {
        "no-restricted-syntax": [
          "error",
          ...RESTRICTED_SYNTAX,
          {
            message:
              "A component file holds its imports, one exported component, and its exported Properties type. Move other symbols to sibling *.types.ts, *.constants.ts, or *.utilities.ts files, or another component to its own file.",
            selector:
              "Program > :not(ImportDeclaration):not(ExportNamedDeclaration[declaration.type='FunctionDeclaration'][declaration.id.name=/^[A-Z]/]):not(ExportNamedDeclaration[declaration.type=/^TS(InterfaceDeclaration|TypeAliasDeclaration)$/][declaration.id.name=/Properties$/])",
          },
          {
            message:
              "A component file exports one component. Move this one to its own file.",
            selector:
              "Program > ExportNamedDeclaration[declaration.type='FunctionDeclaration'] ~ ExportNamedDeclaration[declaration.type='FunctionDeclaration']",
          },
          {
            message:
              "A component file declares only its own Properties type. Move this one to the file of the component it belongs to.",
            selector:
              "Program > ExportNamedDeclaration[declaration.type=/^TS(InterfaceDeclaration|TypeAliasDeclaration)$/] ~ ExportNamedDeclaration[declaration.type=/^TS(InterfaceDeclaration|TypeAliasDeclaration)$/]",
          },
        ],
      },
    },
    {
      basePath,
      files: ["src/components/**/hooks/**/use-*.ts"],
      ignores: HOOK_SIBLING_FILES,
      rules: {
        "no-restricted-syntax": [
          "error",
          ...RESTRICTED_SYNTAX,
          {
            message:
              "A hook file holds its imports, one exported hook, and the private helper functions below it. Move types and constants to its sibling *.types.ts and *.constants.ts files.",
            selector:
              "Program > :not(ImportDeclaration):not(FunctionDeclaration):not(ExportNamedDeclaration[declaration.type='FunctionDeclaration'][declaration.id.name=/^use[A-Z]/])",
          },
          {
            message:
              "A hook file exports one hook. Move this one to its own use-<name>/ folder.",
            selector:
              "Program > ExportNamedDeclaration[declaration.type='FunctionDeclaration'] ~ ExportNamedDeclaration[declaration.type='FunctionDeclaration']",
          },
        ],
      },
    },
    {
      basePath,
      files: ["src/routes/**/*.tsx"],
      ignores: ["**/*.test.tsx"],
      rules: {
        "no-restricted-syntax": [
          "error",
          ...RESTRICTED_SYNTAX,
          {
            message:
              "A route file holds its imports, its exported Route, and the components the route renders. Move other symbols to *.types.ts, *.constants.ts, or *.utilities.ts files.",
            selector:
              "Program > :not(ImportDeclaration):not(ExportNamedDeclaration[declaration.type='VariableDeclaration'][declaration.declarations.0.id.name='Route']):not(FunctionDeclaration[id.name=/^[A-Z]/])",
          },
        ],
      },
    },
  ];
}

/**
 * Fails a unit test that mocks a module without resetting the shared registry,
 * which would leak the mock into other test files.
 */
function defineSharedRegistryReset(basePath: string): ConfigWithExtends {
  return {
    basePath,
    files: ["src/**/*.unit.test.{ts,tsx}", "testing/**/*.unit.test.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX,
        {
          message:
            "This file mocks a module in a shared registry. Call vi.resetModules() in a vi.hoisted() at the top of the file.",
          selector:
            "Program:has(CallExpression[callee.object.name='vi'][callee.property.name=/^(mock|doMock)$/]):not(:has(Program > ExpressionStatement > CallExpression[callee.object.name='vi'][callee.property.name='hoisted'] > ArrowFunctionExpression > BlockStatement > ExpressionStatement > CallExpression[callee.object.name='vi'][callee.property.name='resetModules']))",
        },
      ],
    },
  };
}

/** Nx tag rules, and the cycles allowed among common packages. */
const MODULE_BOUNDARIES = {
  depConstraints: [
    {
      onlyDependOnLibsWithTags: ["type:package"],
      sourceTag: "type:application",
    },
    // The ic-suite spine, stated once for every toolchain on the layer tags:
    // `interface <- input, output <- core <- cli, nx`. The name rules below
    // stay and catch what these cannot: a package tagged into the wrong layer
    // and an edge into another toolchain.
    {
      onlyDependOnLibsWithTags: ["name:configuration", "name:testing"],
      sourceTag: "layer:interface",
    },
    {
      onlyDependOnLibsWithTags: [
        "layer:interface",
        "name:configuration",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "layer:input",
    },
    {
      onlyDependOnLibsWithTags: [
        "layer:interface",
        "name:configuration",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "layer:output",
    },
    {
      onlyDependOnLibsWithTags: [
        "layer:core",
        "layer:input",
        "layer:interface",
        "layer:output",
        "name:configuration",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "layer:core",
    },
    {
      onlyDependOnLibsWithTags: [
        "layer:core",
        "layer:input",
        "layer:interface",
        "layer:output",
        "name:configuration",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "layer:cli",
    },
    {
      onlyDependOnLibsWithTags: [
        "layer:core",
        "layer:input",
        "layer:interface",
        "layer:output",
        "name:configuration",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "layer:nx",
    },
    // Callidescope package graph, one way only. Interface is the leaf; input
    // and output reach nothing but interface; core traces over input and
    // output; the CLI wraps the run.
    {
      onlyDependOnLibsWithTags: ["name:testing"],
      sourceTag: "name:callidescope-interface",
    },
    {
      onlyDependOnLibsWithTags: ["name:callidescope-interface", "name:testing"],
      sourceTag: "name:callidescope-input",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:callidescope-core",
        "name:callidescope-input",
        "name:callidescope-interface",
        "name:callidescope-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:callidescope-core",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:callidescope-interface",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:callidescope-output",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:callidescope-input",
        "name:callidescope-interface",
        "name:callidescope-core",
        "name:callidescope-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:callidescope-cli",
    },
    // The Nx plugin sits on the same four packages the CLI does, never on the
    // CLI, and nothing may depend back on it. That keeps `@nx/devkit` out of
    // every package that traces. It is the only callidescope package Nx reaches.
    {
      onlyDependOnLibsWithTags: [
        "name:callidescope-input",
        "name:callidescope-interface",
        "name:callidescope-core",
        "name:callidescope-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:callidescope-nx",
    },
    // Codependix package graph, on the ic-suite spine:
    // `interface <- input, output <- core <- cli, nx`. The Nx plugin wraps the
    // run in-process and never reaches the cli.
    {
      onlyDependOnLibsWithTags: ["name:testing"],
      sourceTag: "name:codependix-interface",
    },
    {
      onlyDependOnLibsWithTags: ["name:codependix-interface", "name:testing"],
      sourceTag: "name:codependix-input",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codependix-core",
        "name:codependix-input",
        "name:codependix-interface",
        "name:codependix-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codependix-core",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codependix-interface",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codependix-output",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codependix-core",
        "name:codependix-input",
        "name:codependix-interface",
        "name:codependix-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codependix-cli",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codependix-core",
        "name:codependix-input",
        "name:codependix-interface",
        "name:codependix-output",
        "name:testing",
      ],
      sourceTag: "name:codependix-nx",
    },
    // Codometer package graph, on the ic-suite spine:
    // `interface <- input, output <- core <- cli, nx`. Interface is the leaf;
    // input resolves the config and command line; output owns every render
    // target; core measures and owns the run; the host only parses and prints.
    {
      onlyDependOnLibsWithTags: ["name:testing"],
      sourceTag: "name:codometer-interface",
    },
    {
      onlyDependOnLibsWithTags: ["name:codometer-interface", "name:testing"],
      sourceTag: "name:codometer-input",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codometer-core",
        "name:codometer-input",
        "name:codometer-interface",
        "name:codometer-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codometer-core",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codometer-interface",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codometer-output",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:codometer-core",
        "name:codometer-input",
        "name:codometer-interface",
        "name:codometer-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codometer-cli",
    },
    // The Nx plugin wraps codometer-core in-process and never reaches the
    // cli, and nothing in the chain may depend back on it, which keeps
    // `@nx/devkit` out of every package that measures a codebase.
    {
      onlyDependOnLibsWithTags: [
        "name:codometer-core",
        "name:codometer-input",
        "name:codometer-interface",
        "name:codometer-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:codometer-nx",
    },
    // Coinagerie package graph, on the ic-suite spine:
    // `interface <- input, output <- core <- cli`.
    // No coinagerie package depends on another toolchain.
    {
      onlyDependOnLibsWithTags: ["name:testing"],
      sourceTag: "name:coinagerie-interface",
    },
    {
      onlyDependOnLibsWithTags: ["name:coinagerie-interface", "name:testing"],
      sourceTag: "name:coinagerie-input",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:coinagerie-core",
        "name:coinagerie-input",
        "name:coinagerie-interface",
        "name:coinagerie-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:coinagerie-core",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:coinagerie-interface",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:coinagerie-output",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:coinagerie-core",
        "name:coinagerie-input",
        "name:coinagerie-interface",
        "name:coinagerie-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:coinagerie-cli",
    },
    // The Nx plugin wraps coinagerie-core in-process and never reaches the
    // cli, and nothing in the chain may depend back on it, which keeps
    // `@nx/devkit` out of every package that reads a codebase.
    {
      onlyDependOnLibsWithTags: [
        "name:coinagerie-core",
        "name:coinagerie-input",
        "name:coinagerie-interface",
        "name:coinagerie-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:coinagerie-nx",
    },
    // Conformetry package graph, on the ic-suite spine:
    // `interface <- input, output <- core <- cli, nx`. `conformetry-interface`
    // is the contracts leaf, so nothing above it has to be imported to reach a
    // type. Placeholder rendering lives in input, because resolving a path
    // substitutes into it.
    {
      onlyDependOnLibsWithTags: ["name:testing"],
      sourceTag: "name:conformetry-interface",
    },
    {
      onlyDependOnLibsWithTags: ["name:conformetry-interface", "name:testing"],
      sourceTag: "name:conformetry-input",
    },
    // One rule for `conformetry-core`, which holds every
    // Language, the existence pass, the scoring primitives, validation, and the
    // run itself, so it reads the input layer and renders through the output
    // layer. Jupyter's delegation to JSON, markdown, and Python is an
    // intra-package import that no rule polices; accepted.
    {
      onlyDependOnLibsWithTags: [
        "name:conformetry-core",
        "name:conformetry-input",
        "name:conformetry-interface",
        "name:conformetry-output",
        "name:testing",
      ],
      sourceTag: "name:conformetry-core",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:conformetry-interface",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:conformetry-output",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:conformetry-core",
        "name:conformetry-input",
        "name:conformetry-interface",
        "name:conformetry-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:conformetry-cli",
    },
    {
      onlyDependOnLibsWithTags: [
        "name:conformetry-core",
        "name:conformetry-input",
        "name:conformetry-interface",
        "name:conformetry-output",
        "name:observability",
        "name:testing",
      ],
      sourceTag: "name:conformetry-nx",
    },
    // The examples package demonstrates the whole toolchain, so it sits
    // above every runtime package and the Nx host. It may not depend on
    // `name:conformetry-cli`, the command-line host: the CLI holds no logic of its
    // own, so nothing ever needs to import it.
    {
      onlyDependOnLibsWithTags: [
        "name:conformetry-core",
        "name:conformetry-input",
        "name:conformetry-interface",
        "name:conformetry-nx",
        "name:conformetry-output",
        "name:testing",
      ],
      sourceTag: "name:conformetry-examples",
    },
    // The testing package reaches only `observability`, for the logger token
    // its Nest module builder mocks, and `processes`, which runs its commands;
    // the cycle that closes with observability's own testing entry is allowed
    // below and nowhere else.
    {
      onlyDependOnLibsWithTags: [
        "name:configuration",
        "name:observability",
        "name:processes",
      ],
      sourceTag: "name:testing",
    },
    // Infrastructure is `type:infrastructure`, not a package, so it is
    // unconstrained and may depend on any project, applications too.
    {
      notDependOnLibsWithTags: ["type:application"],
      sourceTag: "type:package",
    },
    {
      notDependOnLibsWithTags: ["framework:nestjs"],
      sourceTag: "framework:react",
    },
    {
      notDependOnLibsWithTags: ["domain:enumerrans", "domain:lexico"],
      sourceTag: "domain:caelundas",
    },
    {
      notDependOnLibsWithTags: ["domain:caelundas", "domain:enumerrans"],
      sourceTag: "domain:lexico",
    },
    {
      notDependOnLibsWithTags: ["domain:caelundas", "domain:lexico"],
      sourceTag: "domain:enumerrans",
    },
  ],
  enforceBuildableLibDependency: true,
  // `@codebase/observability/testing` builds its logger-context assertion on
  // the testing package's module builder, which mocks observability's logger,
  // and `processes`' tests use the same builder while `testing` runs commands
  // through `processes`. Each carries `implicitDependencies: ["!testing"]`,
  // which keeps the edge out of the task graph, so no cycle orders a build.
  ignoredCircularDependencies: [
    ["observability", "testing"],
    ["processes", "testing"],
  ],
};

export default [
  // 🚫 Global Ignores
  // Patterns excluded from ALL linting (build output, generated code, locks)
  {
    ignores: [
      "**/dist",
      "**/node_modules",
      "**/.venv",
      "**/coverage",
      "**/.conformetry",
      "**/.nx",
      "**/build",
      "**/tmp",
      "**/*.min.js",
      // OpenWiki's generated pages, and the `.claims/` and `.page-manifest.json` files beside them.
      // The generator rewrites all of it on refresh, so nothing here is hand-edited.
      // Matched from either root, since `documentation/` is linted by the root run and by its own project.
      "**/openwiki/**",
      // Python tool caches — generated, gitignored, and never source. .pytest_cache
      // writes a README.md, which the root eslint target's `**/*.md` glob reaches
      "**/.pytest_cache/**",
      "**/.mypy_cache/**",
      "**/.ruff_cache/**",
      // Agent scratch space — gitignored (`.superpowers/sdd/.gitignore` is a
      // bare `*`) and never source, the same reason as the Python caches above
      "**/.superpowers/**",
      // meanderaw's draw run writes its index and family pages here — gitignored,
      // never source, and gigabytes at the default edge budget, past the 2 GiB a
      // single file read can hold, so reading one would crash the whole run
      "**/projects/meanderaw/meanderaw-cli/output/**",
      // sempientor's rendered dictionary and summaries — committed, but their
      // text is arbitrary data, and a `://` escaped as `:\//` crashes
      // `markdown/no-invalid-label-refs`. The hand-written LICENSE.md is linted.
      // Listed from the root and, since a project run's paths start at its own
      // root, from sempientor-cli.
      "**/projects/sempientor/sempientor-cli/output/dictionary.md",
      "**/projects/sempientor/sempientor-cli/output/surveys/**",
      "output/dictionary.md",
      "output/surveys/**",
      // Nested agent worktrees — full copies of this repository, gitignored,
      // which ESLint does not read. Anchored to the root: a `**/` prefix would
      // also match the path of a checkout that is itself one of them.
      ".claude/worktrees/**",
      // The `.worktrees/` checkouts of this repository, the same way.
      ".worktrees/**",
      "**/vite.config.*.timestamp*",
      "**/vitest.config.*.timestamp*",
      "**/codometer-report.json",
      "**/CHANGELOG.md",
      "lint-staged.config.ts",
      // Shadcn generated components
      "**/projects/common/presentation/src/components/examples/**",
      "**/projects/common/presentation/src/components/reui/**",
      "**/projects/common/presentation/src/components/ui/**",
      "**/projects/common/presentation/src/lib/**",
      "**/projects/common/presentation/src/hooks/**",
      // Lock files and Helm templates use formats that can't be linted
      "**/pnpm-lock.yaml",
      // skills-lock.json is machine-generated by the skills.sh CLI — key order is not controllable
      "skills-lock.json",
      "**/helm/**/templates/**",
      // Terraform providers and generated files
      "**/.terraform/**",
      // Symlinked mirrors of AGENTS.md — linted once at the source
      ".claude/CLAUDE.md",
      ".github/copilot-instructions.md",
      // Raw data folders (large JSON dumps, not source code)
      "**/data/wikipedia/**",
      "**/data/wiktionary/**",
      "**/data/library/**",
      "**/projects/lexico/lexico-cli/data/**",
      // Genuine line-delimited JSON fixtures: one document per line, not one JSON document.
      "**/testing/fixtures/**/*.jsonl",
      "**/projects/lexico/lexico-cli/src/modules/lexico-ingestion/modules/literature/literature.constants.ts",
      "**/projects/lexico/lexico-cli/src/modules/library/library.constants.ts",
      "**/library.json",
    ],
  },

  // 📂 Project Structure
  // Enforces folder architecture, kebab-case naming, and explicit abbreviation blocks
  {
    plugins: {
      "project-structure": projectStructurePlugin,
    },
    rules: {
      "project-structure/folder-structure": ["error", FOLDER_STRUCTURE],
    },
  },

  // 📄 HTML Placement
  // `.html` is matched by no other block, so ESLint never visits it and the structure rule
  // never judges its path. A parser yielding an empty `Program` lets the rule see the path
  // without parsing HTML. Markdown is handled separately, below, see Markdown Placement.
  {
    files: ["**/*.html"],
    languageOptions: {
      parser: projectStructureParser,
    },
  },

  // 📢 Logger Convention
  // Flags a log call whose message does not start with an emoji naming its subject, then a verb
  // in present progressive or past tense. Test files are excluded: they build malformed messages on purpose.
  {
    files: [
      "**/*.ts",
      "**/*.tsx",
      "**/*.mts",
      "**/*.cts",
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
      "**/*.jsx",
    ],
    ignores: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/testing/**",
      "**/__tests__/**",
    ],
    plugins: {
      "logger-convention": conventionalLogMessagePlugin,
      "no-enum": noEnumPlugin,
    },
    rules: {
      "logger-convention/conventional-log-message": "error",
      "no-enum/no-enum": "error",
    },
  },

  // ✅ Base ESLint Recommended
  // Core ESLint recommended rules applied to all non-markdown source files
  {
    ...eslint.configs.recommended,
    files: [
      "**/*.ts",
      "**/*.tsx",
      "**/*.mts",
      "**/*.cts",
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
      "**/*.jsx",
      "**/*.json",
      "**/*.jsonc",
      "**/*.json5",
      "**/*.yaml",
      "**/*.yml",
    ],
  },

  // 🏗️ Nx Plugin
  // Module boundary enforcement and dependency validation
  ...nxPlugin.configs["flat/base"],
  ...nxPlugin.configs["flat/typescript"],
  ...nxPlugin.configs["flat/javascript"],

  // 🦄 Unicorn Recommended Rules
  // Code quality and modern JavaScript patterns
  {
    ...eslintPluginUnicorn.configs.recommended,
    files: [
      "**/*.ts",
      "**/*.tsx",
      "**/*.mts",
      "**/*.cts",
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
      "**/*.jsx",
    ],
  },

  // 🦄 Unicorn Rule Overrides
  // Disable rules that conflict with existing conventions
  {
    files: [
      "**/*.ts",
      "**/*.tsx",
      "**/*.mts",
      "**/*.cts",
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
      "**/*.jsx",
    ],
    rules: {
      // PascalCase React components and kebab-case filenames are used throughout
      "unicorn/filename-case": "off",
      // null is used extensively in the codebase (React refs, database nulls, API contracts)
      "unicorn/no-null": "off",
      // Abbreviations are banned per ESLint and CSpell config — only `args` and `str` are acceptable
      "unicorn/prevent-abbreviations": [
        "warn",
        {
          allowList: {
            // args: `arguments` is a reserved keyword in JavaScript
            args: true,
            // charSet: TanStack Router meta API property name (external interface contract)
            charSet: true,
            // envFilePath: NestJS ConfigModule.forRoot API property name (external interface contract)
            envFilePath: true,
            // rel: TanStack Router meta API property name (external interface contract)
            rel: true,
            // str: `string` is a reserved keyword in TypeScript
            str: true,
          },
          checkDefaultAndNamespaceImports: true,
          checkFilenames: false,
          checkProperties: true,
          checkShorthandImports: true,
          checkShorthandProperties: true,
          checkVariables: true,
          ignore: [
            /\.e2e$/,
            /\.cjs$/,
            /\.mjs$/,
            /\.d\.ts$/,
            /vite\.config\..*$/,
            /vitest\.config\..*$/,
            /eslint\.config\..*$/,
            /package\.json/,
            // React component property type names use the standard `Props` suffix
            /\w+Props$/,
          ],
          // The map spells out every abbreviation CSpell's `flagWords` also bans.
          // cspell:disable
          replacements: {
            app: { application: true },
            arr: { array: true },
            auth: { authentication: true, authorization: true },
            bg: { background: true },
            bool: { boolean: true },
            char: { character: true },
            col: { column: true },
            ctx: { context: true },
            cur: { current: true },
            curr: { current: true },
            db: { database: true },
            decl: { declaration: true },
            dev: { development: true },
            dir: { directory: true },
            e: { error: true, event: true },
            el: { element: true },
            env: { environment: true },
            fn: { function: true },
            hex: { hexadecimal: true },
            i: { index: true },
            idx: { index: true },
            j: { index: true },
            k: { index: true },
            max: { maximum: true },
            min: { minimum: true },
            nav: { navigation: true },
            num: { number: true },
            obj: { object: true },
            param: { parameter: true },
            pkg: { package: true },
            prod: { production: true },
            px: { pixel: true },
            rel: { relative: true },
            req: { request: true },
            res: { response: true },
            ret: { return: true },
            src: { source: true },
            stg: { staging: true },
            temp: { temporary: true },
            tmp: { temporary: true },
            txt: { text: true },
            util: { utility: true },
            val: { value: true },
          },
          // cspell:enable
        },
      ],
      // reduce() is used in pipeline transformations and aggregations
      "unicorn/no-array-reduce": "off",
      // forEach() is acceptable for imperative operations with side effects
      "unicorn/no-array-for-each": "off",
      // CJS config files exist (.cjs extensions for tools that don't support ESM)
      "unicorn/prefer-module": "off",
      // CLI applications (caelundas) use process.exit() for clean shutdown
      "unicorn/no-process-exit": "off",
      // Not all entry points support top-level await (CJS configs, legacy tooling)
      "unicorn/prefer-top-level-await": "off",
      // ESLint core rule no-nested-ternary already handles this
      "unicorn/no-nested-ternary": "off",
      // Placeholder files with only a comment header are intentional
      "unicorn/no-empty-file": "off",
      // Preserve readability for long numeric literals with separators
      "unicorn/numeric-separators-style": "off",
    },
  },

  // 🦄 Unicorn Test File Relaxations
  // Allow test-specific patterns
  {
    files: ["**/*.test.ts", "**/testing/**"],
    rules: {
      // Test helpers are often defined inline for clarity
      "unicorn/consistent-function-scoping": "off",
      // Explicit undefined in test assertions is acceptable
      "unicorn/no-useless-undefined": "off",
      // Abbreviation rules are too strict for test files (e.g. catch (e), mock variable names)
      "unicorn/prevent-abbreviations": "off",
    },
  },

  // 🦄 Unicorn Config File Relaxations
  // Allow CommonJS patterns in config files
  {
    files: [
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
      "**/*.config.ts",
      "**/*.config.mts",
      "**/vite.config.*",
      "**/vitest.config.*",
      "**/eslint.config.*",
    ],
    rules: {
      // Config files explicitly use .cjs extension when CommonJS is required
      "unicorn/prefer-module": "off",
      // Config files often use schema-defined property names that are abbreviations
      "unicorn/prevent-abbreviations": "off",
    },
  },

  // ⚙️ Main Configuration
  // Core rules for all TS/JS source files: module boundaries, import ordering,
  // strict TypeScript type safety, naming conventions, and best practices.
  // Rooted at the workspace, so its ignores name this file and not the
  // `configuration/eslint.config.ts` every project keeps beside its own root.
  {
    basePath: tsconfigRootDir,
    files: [
      "**/*.ts",
      "**/*.tsx",
      "**/*.mts",
      "**/*.cts",
      "**/*.js",
      "**/*.mjs",
      "**/*.cjs",
      "**/*.jsx",
    ],
    ignores: [
      "lint-staged.config.ts",
      "prettier.config.ts",
      "configuration/eslint.config.ts",
    ],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      "better-max-params": betterMaxParamsPlugin,
      import: importPlugin,
      perfectionist: perfectionistPlugin,
    },
    rules: {
      "@nx/dependency-checks": [
        "error",
        {
          ignoredDependencies: ["@codebase/observability"],
        },
      ],
      "@nx/enforce-module-boundaries": ["error", MODULE_BOUNDARIES],

      "import/default": "off", // TypeScript handles this
      "import/named": "off", // TypeScript handles this
      "import/namespace": "off", // TypeScript handles this
      "import/no-duplicates": "error",
      "import/no-named-as-default-member": "off", // TypeScript handles this
      "import/no-relative-packages": "error",
      "import/no-relative-parent-imports": "warn",
      "import/no-unresolved": "off", // TypeScript handles this
      "perfectionist/sort-array-includes": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-arrays": ["off"],
      "perfectionist/sort-classes": [
        "error",
        {
          groups: [
            "constructor",
            "index-signature",
            "static-property",
            "static-block",
            "private-property",
            "protected-property",
            "property",
            "accessor-property",
            "static-method",
            "private-method",
            "protected-method",
            "get-method",
            "set-method",
            "method",
          ],
          order: "asc",
          type: "natural",
        },
      ],
      "perfectionist/sort-decorators": [
        "error",
        { order: "asc", partitionByNewLine: true, type: "natural" },
      ],
      "perfectionist/sort-enums": [
        "error",
        { order: "asc", partitionByNewLine: true, type: "natural" },
      ],
      "perfectionist/sort-export-attributes": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-exports": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-heritage-clauses": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-import-attributes": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-imports": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
            "type",
          ],
          ignoreCase: true,
          internalPattern: ["^@codebase/.+"],
          newlinesBetween: 1,
          order: "asc",
          type: "natural",
        },
      ],
      "perfectionist/sort-interfaces": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-intersection-types": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-maps": ["error", { order: "asc", type: "natural" }],
      "perfectionist/sort-modules": [
        "error",
        {
          groups: [
            "declare-enum",
            "export-enum",
            "enum",
            ["declare-interface", "declare-type"],
            ["export-interface", "export-type"],
            ["interface", "type"],
            "declare-class",
            "class",
            "export-class",
            "declare-function",
            "export-function",
            "function",
          ],
          order: "asc",
          type: "natural",
        },
      ],
      "perfectionist/sort-named-exports": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-named-imports": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-object-types": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-objects": [
        "error",
        {
          order: "asc",
          partitionByComment: true,
          partitionByNewLine: true,
          type: "natural",
        },
      ],
      "perfectionist/sort-sets": ["error", { order: "asc", type: "natural" }],
      "perfectionist/sort-switch-case": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-union-types": [
        "error",
        { order: "asc", type: "natural" },
      ],
      "perfectionist/sort-variable-declarations": [
        "error",
        { order: "asc", type: "natural" },
      ],

      // Strict TypeScript rules
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/consistent-type-exports": [
        "error",
        {
          fixMixedExportsWithInlineTypeSpecifier: true,
        },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          fixStyle: "inline-type-imports",
          prefer: "type-imports",
        },
      ],
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        {
          allowExpressions: true,
          allowHigherOrderFunctions: true,
          allowTypedFunctionExpressions: true,
        },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/naming-convention": [
        "error",
        {
          filter: {
            match: false,
            regex: "^(_|__(filename|dirname))$",
          },
          format: ["camelCase"],
          selector: "default",
        },
        {
          filter: {
            match: false,
            regex: "^__(filename|dirname)$",
          },
          format: ["camelCase", "UPPER_CASE", "PascalCase"],
          selector: "variable",
        },
        {
          format: ["camelCase", "PascalCase"],
          selector: "function",
        },
        {
          format: ["PascalCase"],
          selector: "typeLike",
        },
        {
          format: ["UPPER_CASE"],
          selector: "enumMember",
        },
        {
          filter: {
            match: false,
            regex: "^_$",
          },
          format: ["camelCase", "PascalCase"],
          selector: "import",
        },
        {
          filter: {
            match: false,
            regex: "^_$",
          },
          format: ["camelCase"],
          leadingUnderscore: "allow",
          selector: "parameter",
        },
        {
          format: null,
          selector: "objectLiteralProperty",
        },
      ],
      "@typescript-eslint/no-confusing-void-expression": [
        "error",
        { ignoreArrowShorthand: true, ignoreVoidOperator: true },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@typescript-eslint/no-meaningless-void-operator": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/prefer-optional-chain": "error",
      "@typescript-eslint/prefer-readonly": "error",
      "@typescript-eslint/prefer-reduce-type-parameter": "error",
      "@typescript-eslint/prefer-return-this-type": "error",
      "@typescript-eslint/promise-function-async": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/restrict-template-expressions": "off",
      "@typescript-eslint/strict-boolean-expressions": "off",
      "@typescript-eslint/switch-exhaustiveness-check": "error",

      // General best practices
      "@typescript-eslint/no-unused-expressions": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/only-throw-error": "error",
      "array-callback-return": "error",
      "better-max-params/better-max-params": [
        "error",
        { constructor: 12, func: 3 },
      ],
      complexity: ["warn", { max: 8 }],
      curly: ["error", "all"],
      eqeqeq: ["error", "always"],
      "grouped-accessor-pairs": ["error", "getBeforeSet"],
      "max-classes-per-file": ["error", { ignoreExpressions: true, max: 1 }],
      "max-depth": ["error", { max: 4 }],
      "max-lines": ["error", { max: 512 }],
      "max-lines-per-function": ["error", { max: 128 }],
      "max-nested-callbacks": ["error", { max: 3 }],
      "max-params": "off", // replaced by better-max-params/better-max-params
      "max-statements": ["error", { max: 16 }],
      "no-alert": "error",
      "no-console": ["warn", { allow: ["warn", "error", "info"] }],
      "no-constructor-return": "error",
      "no-debugger": "error",
      "no-duplicate-imports": "off", // import/no-duplicates handles this
      "no-else-return": ["warn", { allowElseIf: false }],
      "no-implicit-coercion": ["error", { allow: ["!!"] }],
      "no-lone-blocks": "error",
      "no-loop-func": "off", // @typescript-eslint/no-loop-func handles this
      "no-param-reassign": "warn",
      "no-promise-executor-return": "error",
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX],
      "no-self-compare": "error",
      "no-shadow": "off", // @typescript-eslint/no-shadow handles this
      "no-throw-literal": "off", // TypeScript ESLint handles this
      "no-unreachable-loop": "error",
      "no-unused-expressions": "off", // TypeScript ESLint handles this
      "no-unused-vars": "off", // TypeScript ESLint handles this
      "no-useless-concat": "error",
      "no-useless-return": "error",
      "no-var": "error",
      "object-shorthand": ["error", "always"],
      "prefer-arrow-callback": "error",
      "prefer-const": "error",
      "prefer-object-spread": "error",
      "prefer-template": "error",
      radix: "error",
      yoda: ["error", "never"],
    },
  },

  // 🧪 Test Code Boundaries
  // A React project's tests and test harnesses may import the testing package,
  // whose Nest and Postgres adapters reach packages tagged `framework:nestjs`;
  // the rule follows dependencies transitively, so only these files drop the
  // React-to-Nest constraint, and a React project's own code still may not.
  {
    files: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/testing/**/*.ts",
      "**/testing/**/*.tsx",
    ],
    rules: {
      "@nx/enforce-module-boundaries": [
        "error",
        {
          ...MODULE_BOUNDARIES,
          depConstraints: MODULE_BOUNDARIES.depConstraints.filter(
            (constraint) => constraint.sourceTag !== "framework:react",
          ),
        },
      ],
    },
  },

  // 🪺 Nest Module Provider Overrides
  // NestJS module metadata can legitimately include provider factory functions
  // with many injected dependencies; allow more parameters in *.module.ts files.
  {
    files: ["**/*.module.ts"],
    rules: {
      "better-max-params/better-max-params": [
        "warn",
        { constructor: 12, func: 12 },
      ],
    },
  },

  // 🧭 Nest Class File Shape
  // Command, service, resolver, and loader files should expose only
  // their class at the top level.
  // Move top-level helpers to *.constants.ts or *.types.ts, or into class members.
  {
    files: [
      "**/*.command.ts",
      "**/*.loader.ts",
      "**/*.module.ts",
      "**/*.resolver.ts",
      "**/*.service.ts",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          message:
            "Only imports and a single top-level class are allowed in NestJS class files. Move top-level symbols onto the class or out to *.constants.ts or *.types.ts.",
          selector:
            "Program > :not(ImportDeclaration):not(ClassDeclaration):not(ExportNamedDeclaration[declaration.type='ClassDeclaration']):not(ExportDefaultDeclaration[declaration.type='ClassDeclaration'])",
        },
      ],
    },
  },

  // 🏷️ Type File Shape
  // Type files should expose only imports plus top-level types and interfaces.
  {
    files: ["**/*.types.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          message:
            "Only imports, interfaces, and type aliases are allowed in type files. Move other symbols to dedicated files.",
          selector:
            "Program > :not(ImportDeclaration):not(TSInterfaceDeclaration):not(TSTypeAliasDeclaration):not(ExportNamedDeclaration[declaration.type='TSInterfaceDeclaration']):not(ExportNamedDeclaration[declaration.type='TSTypeAliasDeclaration'])",
        },
      ],
    },
  },

  // 🧱 Constant File Shape
  // Constant files should expose only imports plus top-level const declarations,
  // and the error classes thrown from beside them.
  {
    files: ["**/*.constants.ts"],
    ignores: [
      "**/projects/caelundas/caelundas-cli/src/modules/ephemeris/ephemeris.constants.ts",
      "**/projects/lexico/lexico-cli/src/modules/lexemes/modules/forms/forms.constants.ts",
      "**/projects/lexico/lexico-cli/src/modules/manual/manual.constants.ts",
      "**/projects/lexico/lexico-cli/src/modules/lexemes/modules/part-of-speech/part-of-speech.constants.ts",
      "**/projects/lexico/lexico-db/src/modules/database/database.constants.ts",
      "**/src/modules/postgresql/postgresql.constants.ts",
      "**/src/modules/ephemeris/ephemeris.constants.ts",
      "**/src/modules/forms/forms.constants.ts",
      "**/src/modules/database/database.constants.ts",
      "**/src/modules/manual/manual.constants.ts",
      "**/src/modules/part-of-speech/part-of-speech.constants.ts",
      "**/src/modules/validator/validator.constants.ts",
    ],
    rules: {
      // The selector below is the guard: the only class a constants file may declare extends
      // `Error`, so lifting the count allows several error classes and nothing else. A module
      // with one error class per cause can keep them in its one constants file.
      "max-classes-per-file": "off",
      "no-restricted-syntax": [
        "error",
        {
          message:
            "Only imports and const declarations are allowed in constant files. Move other top-level symbols to dedicated files.",
          selector:
            "Program > :not(ImportDeclaration):not(VariableDeclaration[kind='const']):not(ExportNamedDeclaration[declaration.type='VariableDeclaration'][declaration.kind='const']):not(ExportDefaultDeclaration[declaration.type='VariableDeclaration'][declaration.kind='const']):not(ClassDeclaration[superClass.type='Identifier'][superClass.name='Error']):not(ExportNamedDeclaration[declaration.type='ClassDeclaration'][declaration.superClass.type='Identifier'][declaration.superClass.name='Error']):not(ExportDefaultDeclaration[declaration.type='ClassDeclaration'][declaration.superClass.type='Identifier'][declaration.superClass.name='Error'])",
        },
      ],
    },
  },

  // 🧩 Entity Files
  // An entities file declares the TypeORM entities or the GraphQL object and
  // input types of one module, so several classes belong in it; the module's name, not the class count, bounds it.
  {
    files: ["**/*.entities.ts"],
    rules: {
      "max-classes-per-file": "off",
    },
  },

  // 🛠️ Utility File Shape
  // Utility files should expose only imports plus top-level functions.
  {
    files: ["**/*.utilities.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          message:
            "Only imports and function declarations are allowed in utility files. Move other top-level symbols to dedicated files.",
          selector:
            "Program > :not(ImportDeclaration):not(FunctionDeclaration):not(ExportNamedDeclaration[declaration.type='FunctionDeclaration']):not(ExportDefaultDeclaration[declaration.type='FunctionDeclaration'])",
        },
      ],
    },
  },

  // 🕸️ Web Application File Shape
  // Each file in a React application's src/ is one kind: a component, a hook, a route,
  // or a types, constants, or utilities file. The rules below reject any file that is none.
  ...WEB_APPLICATION_ROOTS.flatMap(defineWebApplicationFileShape),

  // 🔁 Shared Module Registry
  // A unit test that mocks a module resets the registry first.
  ...WEB_APPLICATION_ROOTS.map(defineSharedRegistryReset),

  // 🔷 TypeScript Strict Type-Checked
  // Enables strict + stylistic type-checked rule sets from typescript-eslint.
  // Requires parserOptions.projectService for type-aware linting.
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.cts"],
    ignores: ["lint-staged.config.ts", "prettier.config.ts"],
  })),
  ...tseslint.configs.stylisticTypeChecked.map((config) => ({
    ...config,
    files: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.cts"],
    ignores: ["lint-staged.config.ts", "prettier.config.ts"],
  })),
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.cts"],
    ignores: ["lint-staged.config.ts", "prettier.config.ts"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      "@typescript-eslint/consistent-return": "error",
      "@typescript-eslint/no-empty-function": "off",
      "@typescript-eslint/no-extraneous-class": [
        "error",
        { allowWithDecorator: true },
      ],
      "@typescript-eslint/no-loop-func": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/no-shadow": "error",
      "@typescript-eslint/no-useless-constructor": "off",
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
    },
  },

  // 📚 TSDoc / JSDoc Documentation
  // Enforces TSDoc syntax, broad JSDoc coverage (including private APIs),
  // TypeScript-aware tag hygiene, and sentence-quality descriptions.
  {
    files: ["**/*.ts", "**/*.tsx"],
    ignores: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "lint-staged.config.ts",
      "prettier.config.ts",
    ],
    plugins: {
      jsdoc: jsdocPlugin,
      tsdoc: tsdocPlugin,
    },
    rules: {
      "jsdoc/check-tag-names": ["warn", { typed: true }],
      "jsdoc/no-blank-blocks": "error",
      "jsdoc/require-description": "warn",
      "jsdoc/require-jsdoc": [
        "error",
        {
          checkConstructors: false,
          contexts: [
            "TSInterfaceDeclaration",
            "TSTypeAliasDeclaration",
            "TSEnumDeclaration",
          ],
          exemptEmptyConstructors: true,
          exemptEmptyFunctions: false,
          publicOnly: false,
          require: {
            ArrowFunctionExpression: false,
            ClassDeclaration: true,
            FunctionDeclaration: true,
            FunctionExpression: false,
            MethodDefinition: true,
          },
        },
      ],
      "tsdoc/syntax": "warn",
    },
    settings: { jsdoc: { mode: "typescript" } },
  },

  // ⚛️ React / Hooks / Accessibility
  // @eslint-react/eslint-plugin: native ESLint 10+ support, TypeScript-first.
  // recommended-typescript covers: no-missing-key, no-array-index-key,
  // no-nested-component-definitions, dom/no-unsafe-target-blank,
  // hooks-extra/rules-of-hooks, hooks-extra/exhaustive-deps, and more.
  {
    ...eslintReact.configs["recommended-typescript"],
    files: ["**/*.tsx", "**/*.jsx"],
  },
  {
    files: ["**/*.tsx", "**/*.jsx"],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      "jsx-a11y": jsxA11yPlugin,
    },
    rules: {
      // Downgrade from the preset's default "error" to "warn"
      "@eslint-react/no-array-index-key": "warn",
      "perfectionist/sort-jsx-props": [
        "error",
        {
          customGroups: [
            { elementNamePattern: "^(key|ref)$", groupName: "reserved" },
            { groupName: "shorthand", modifiers: ["shorthand"] },
          ],
          groups: ["reserved", "unknown", "shorthand"],
          order: "asc",
          type: "natural",
        },
      ],

      // Accessibility rules
      ...jsxA11yPlugin.configs.recommended.rules,
    },
  },

  // 🧪 Test Files
  // Relaxed rules for test files: allow `any`, unsafe operations, and console
  {
    files: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/testing/**/*.{ts,tsx,mts,cts,js,mjs,cjs,jsx}",
      "**/__tests__/**/*.{ts,tsx,mts,cts,js,mjs,cjs,jsx}",
    ],
    languageOptions: {
      globals: {
        ...vitestPlugin.environments.env.globals,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      vitest: vitestPlugin,
    },
    rules: {
      ...vitestPlugin.configs.recommended.rules,
      "@typescript-eslint/consistent-return": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-shadow": "off", // test scopes commonly shadow outer variables
      "@typescript-eslint/no-unsafe-assignment": "warn",
      "@typescript-eslint/no-unsafe-call": "warn",
      "@typescript-eslint/no-unsafe-member-access": "warn",
      "@typescript-eslint/no-unsafe-return": "warn",
      "@typescript-eslint/unbound-method": "off",
      "better-max-params/better-max-params": "off",
      complexity: "off",
      "max-classes-per-file": "off",
      "max-depth": "off",
      "max-lines": "off",
      "max-lines-per-function": "off",
      "max-nested-callbacks": "off",
      "max-params": "off",
      "max-statements": "off",
      "no-console": "off",
      "no-param-reassign": "off", // mocks commonly mutate parameters
      "vitest/consistent-each-for": [
        "error",
        {
          describe: "each",
          it: "each",
          suite: "each",
          test: "each",
        },
      ],
      "vitest/consistent-test-filename": "error",
      "vitest/consistent-test-it": "error",
      "vitest/consistent-vitest-vi": "error",
      "vitest/hoisted-apis-on-top": "error",
      "vitest/max-nested-describe": ["error", { max: 3 }],
      "vitest/expect-expect": [
        "error",
        {
          // The shared testing helpers assert for the test that calls them.
          assertFunctionNames: ["expect", "expectLoggerContext"],
        },
      ],
      "vitest/no-alias-methods": "error",
      "vitest/no-commented-out-tests": "error",
      "vitest/no-disabled-tests": "error",
      "vitest/no-duplicate-hooks": "error",
      "vitest/no-focused-tests": "error",
      "vitest/no-identical-title": "error",
      "vitest/no-import-node-test": "error",
      "vitest/no-restricted-matchers": [
        "error",
        {
          toBeFalsy:
            "Use toBe(false) or a more specific matcher for clearer assertions.",
          toBeTruthy:
            "Use toBe(true) or a more specific matcher for clearer assertions.",
        },
      ],
      "vitest/no-standalone-expect": "error",
      "vitest/no-test-prefixes": "error",
      "vitest/no-test-return-statement": "error",
      "vitest/no-unneeded-async-expect-function": "error",
      "vitest/padding-around-after-all-blocks": "error",
      "vitest/padding-around-after-each-blocks": "error",
      "vitest/padding-around-all": "error",
      "vitest/padding-around-before-all-blocks": "error",
      "vitest/padding-around-before-each-blocks": "error",
      "vitest/padding-around-describe-blocks": "error",
      "vitest/padding-around-expect-groups": "error",
      "vitest/padding-around-test-blocks": "error",
      "vitest/prefer-called-exactly-once-with": "error",
      "vitest/prefer-called-times": "error",
      "vitest/prefer-called-with": "error",
      "vitest/prefer-comparison-matcher": "error",
      "vitest/prefer-describe-function-title": "error",
      "vitest/prefer-each": "error",
      "vitest/prefer-equality-matcher": "error",
      "vitest/prefer-expect-assertions": "off",
      "vitest/prefer-expect-resolves": "error",
      "vitest/prefer-hooks-in-order": "error",
      "vitest/prefer-hooks-on-top": "error",
      "vitest/prefer-importing-vitest-globals": "error",
      "vitest/prefer-lowercase-title": "error",
      "vitest/prefer-mock-promise-shorthand": "error",
      "vitest/prefer-mock-return-shorthand": "error",
      "vitest/prefer-strict-equal": "error",
      "vitest/prefer-to-be": "error",
      "vitest/prefer-to-contain": "error",
      "vitest/prefer-to-have-been-called-times": "error",
      "vitest/prefer-to-have-length": "error",
      "vitest/prefer-vi-mocked": "error",
      "vitest/require-awaited-expect-poll": "error",
      "vitest/require-mock-type-parameters": [
        "warn",
        { checkImportFunctions: false },
      ],
      "vitest/require-to-throw-message": "error",
      "vitest/require-top-level-describe": [
        "error",
        { maxNumberOfTopLevelDescribes: 1 },
      ],
      "vitest/unbound-method": "error",
      "vitest/valid-describe-callback": "error",
      "vitest/valid-expect": "error",
      "vitest/valid-expect-in-promise": "error",
    },
    settings: {
      vitest: {
        typecheck: true,
      },
    },
  },

  // 🧪 Test Setup Files
  // Setup/mocks files execute global hooks via Vitest setupFiles and are not test suites.
  {
    files: ["**/testing/setup.ts", "**/testing/mocks.ts"],
    rules: {
      "vitest/require-top-level-describe": "off",
    },
  },

  // 📜 Scripts Folder
  // Allow console statements in scripts — these are CLI utilities, not application code
  {
    files: ["scripts/**/*.{ts,mts,cts,js,mjs,cjs}"],
    rules: {
      "no-console": "off",
    },
  },

  // 🟨 JavaScript Config Files
  // Disables ALL type-checked rules for .js/.mjs/.cjs files since they
  // lack TypeScript type information (e.g., *.config.cjs, commitlint.config.ts)
  {
    files: ["**/*.js", "**/*.mjs", "**/*.cjs"],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      // Disable ALL type-checked rules for JS files
      "@typescript-eslint/await-thenable": "off",
      "@typescript-eslint/consistent-return": "off",
      "@typescript-eslint/consistent-type-exports": "off",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/naming-convention": "off",
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-empty-function": "off",
      "@typescript-eslint/no-floating-promises": "off",
      "@typescript-eslint/no-meaningless-void-operator": "off",
      "@typescript-eslint/no-misused-promises": "off",
      "@typescript-eslint/no-unnecessary-boolean-literal-compare": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unnecessary-type-assertion": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/no-useless-constructor": "off",
      "@typescript-eslint/only-throw-error": "off",
      "@typescript-eslint/prefer-optional-chain": "off",
      "@typescript-eslint/prefer-readonly": "off",
      "@typescript-eslint/prefer-reduce-type-parameter": "off",
      "@typescript-eslint/prefer-return-this-type": "off",
      "@typescript-eslint/promise-function-async": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/switch-exhaustiveness-check": "off",
    },
  },

  // 📦 JSON Files
  // JSON/JSONC/JSON5 linting with style enforcement and Nx dependency checks
  ...jsoncPlugin.configs["flat/recommended-with-jsonc"].map((config) => ({
    ...config,
    files: ["**/*.json", "**/*.jsonc", "**/*.jsonl", "**/*.json5"],
  })),
  {
    files: ["**/*.json", "**/*.jsonc", "**/*.jsonl", "**/*.json5"],
    ignores: ["projectStructure.cache.json"],
    rules: {
      // Keep Nx dependency checks enabled
      "@nx/dependency-checks": [
        "error",
        {
          ignoredDependencies: ["@codebase/observability"],
        },
      ],
      // JSONC style rules
      "jsonc/comma-dangle": ["error", "never"],
      "jsonc/indent": ["error", 2],
      "jsonc/quotes": ["error", "double"],
      "jsonc/sort-array-values": [
        "error",
        {
          minValues: 2,
          order: { caseSensitive: false, natural: true, type: "asc" },
          pathPattern: String.raw`^(?!(?:.*\.)?commands?$)`,
        },
      ],
      // Exempt the `exports` subtree from sorting so package condition order
      // (e.g., `types` before `default`) can be manually controlled for correct
      // TypeScript declaration resolution without being sorted alphabetically.
      "jsonc/sort-keys": [
        "error",
        {
          minKeys: 2,
          order: { caseSensitive: false, natural: false, type: "asc" },
          pathPattern: String.raw`^(?!(?:.*\.)?exports(?:[\[.].*)?$)`,
        },
      ],
    },
  },

  // 🧭 tsconfig.json path aliases
  // Aliases are for cross-project mappings only: a self-referential one hides
  // cycles from dependency-cruiser. From a project's `configuration/` folder, one
  // `../` reaches its own files; `node_modules` shims and non-`@`/`~` keys pass.
  {
    files: ["**/configuration/tsconfig.json"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          message:
            "Self-referential tsconfig path alias. Import local files with a relative path instead; reserve path aliases for cross-project mappings.",
          selector:
            "JSONProperty[key.value=/^[@~]/] > JSONArrayExpression > JSONLiteral[value=/^\\.\\.\\/(?!\\.)/]:not([value=/node_modules/])",
        },
      ],
    },
  },

  // 📦 JSONC Files
  // JSONC files support trailing commas; align with Prettier's trailingComma: "all" + jsonc parser
  {
    files: ["**/*.jsonc"],
    rules: {
      "jsonc/comma-dangle": ["error", "always-multiline"],
    },
  },

  // 🐳 devcontainer.json files
  // Allow line-separated groups in devcontainer.json for security audit tool flexibility
  {
    files: ["**/devcontainer.json"],
    rules: {
      "jsonc/sort-array-values": [
        "error",
        {
          minValues: 2,
          order: { caseSensitive: false, natural: true, type: "asc" },
          pathPattern: "^(?!runArgs$)",
        },
      ],
    },
  },

  // 🧩 nx.json project patterns
  // Nx reads `projects` patterns in order, and a pattern opening with `!` starts from every
  // project. Sorting moves exclusions ahead of the include they narrow, so `release.projects`
  // would silently match all projects instead of the publishable ones.
  {
    files: ["**/nx.json"],
    rules: {
      "jsonc/sort-array-values": [
        "error",
        {
          minValues: 2,
          order: { caseSensitive: false, natural: true, type: "asc" },
          pathPattern: String.raw`^(?!(?:.*\.)?(?:commands?|projects)$)`,
        },
      ],
    },
  },

  // 🕸️ codependix graph JSON files
  // Their array order follows each source's discovery order, not alphabetical. Enforcing
  // order here would make every `codependix map --write` fail its own `--check`, the same
  // conflict `configuration/lint/.oxfmtignore` solves for `oxfmt` and `.conformetry/**`.
  {
    files: ["**/codependix-*graph.json"],
    rules: {
      "jsonc/sort-array-values": "off",
    },
  },

  // 📋 YAML Files
  // YAML/YML linting with indent, quoting, and best practice rules
  ...eslintPluginYml.configs["flat/standard"].map((config) => ({
    ...config,
    files: ["**/*.yaml", "**/*.yml"],
  })),
  ...eslintPluginYml.configs["flat/prettier"].map((config) => ({
    ...config,
    files: ["**/*.yaml", "**/*.yml"],
  })),
  {
    files: ["**/*.yaml", "**/*.yml"],
    rules: {
      // Style rules
      "yml/indent": ["error", 2],
      "yml/key-spacing": ["error", { afterColon: true, beforeColon: false }],
      "yml/no-multiple-empty-lines": [
        "error",
        { max: 1, maxBOF: 0, maxEOF: 0 },
      ],
      "yml/quotes": ["error", { avoidEscape: false, prefer: "double" }],
      "yml/spaced-comment": ["error", "always"],

      // Best practices
      "yml/no-empty-document": "error",
      "yml/no-empty-key": "error",
      "yml/no-empty-mapping-value": "off", // Allow empty values (common in GitHub Actions triggers)
      "yml/no-empty-sequence-entry": "error",
      "yml/no-tab-indent": "error",
      "yml/plain-scalar": ["error", "always"],

      // Disable sorting by default (can be enabled per-project)
      "yml/sort-keys": "off",
      "yml/sort-sequence-values": "off",
    },
  },

  // ⚙️ Config File Overrides
  // Tooling config files use relative paths to import shared workspace config
  // (e.g., eslint.config.ts, tailwind.config.cjs extending root config files).
  // They cannot use npm scope resolution because the shared config files are not
  // publishable packages — they live in configuration/ at the workspace root.
  {
    files: [
      "**/*.config.ts",
      "**/*.config.js",
      "**/*.config.mjs",
      "**/*.config.cjs",
    ],
    rules: {
      "@nx/enforce-module-boundaries": "off",
      "import/no-relative-packages": "off",
      "import/no-relative-parent-imports": "off",
      // Config files often contain large inline object/array definitions
      "max-classes-per-file": "off",
      "max-lines": "off",
      "max-lines-per-function": "off",
    },
  },

  // 🔬 Vitest Config Files
  // Disable type-checked rules for vitest configs (circular dependency issues)
  {
    files: ["**/vitest.config.ts", "**/vitest.config.base.ts"],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
    },
  },

  // 🔧 Self-Config
  // Relaxed rules for eslint.config.ts itself (plugin typing limitations)
  {
    files: ["configuration/eslint.config.ts"],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      "@typescript-eslint/no-unnecessary-boolean-literal-compare": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
    },
  },

  // 📝 Markdown Placement
  // Judges where every markdown file sits, generated pages included. It runs the same
  // `folder-structure` rule as the rest of the workspace, bound to mdast's root node.
  // Without it an undeclared markdown directory, such as `openwiki/`, would pass lint.
  {
    files: ["**/*.md"],
    language: "markdown/gfm",
    languageOptions: {
      frontmatter: "yaml",
    },
    plugins: {
      // Registered here rather than only below, because `language:
      // "markdown/gfm"` resolves against the plugins of the config this file
      // ends up with — and a generated page excluded from the rules below
      // would otherwise fail with `Could not find "gfm" in plugin "markdown"`.
      markdown,
      "markdown-structure": markdownStructurePlugin,
    },
    rules: {
      "markdown-structure/folder-structure": ["error", FOLDER_STRUCTURE],
    },
  },

  // 📝 Markdown Files
  // GitHub Flavored Markdown rules for the markdown this repository writes. `openwiki/` is
  // excluded, since its generated pages must not be hand-edited, as with the vendored skills.
  // Placement is still judged for those pages.
  {
    files: ["**/*.md"],
    ignores: [".agents/**", "documentation/openwiki/**", "openwiki/**"],
    rules: {
      // Enable markdown-specific rules
      "markdown/fenced-code-language": "warn",
      "markdown/heading-increment": "error",
      "markdown/no-bare-urls": "off",
      "markdown/no-duplicate-definitions": "error",
      "markdown/no-duplicate-headings": "warn",
      "markdown/no-empty-definitions": "error",
      "markdown/no-empty-images": "error",
      "markdown/no-empty-links": "error",
      // `details` and `summary` are the one disclosure GitHub renders that markdown cannot express.
      // `strong` is allowed because `**bold**` is not reprocessed inside a summary on the same line as its `<details>`,
      // so `<strong>` is the only way to bold a summary. MD033 permits inline HTML.
      "markdown/no-html": [
        "error",
        { allowed: ["a", "details", "img", "strong", "summary"] },
      ],
      "markdown/no-invalid-label-refs": "error",
      "markdown/no-missing-atx-heading-space": "error",
      "markdown/no-missing-label-refs": "error",
      "markdown/no-missing-link-fragments": "error",
      "markdown/no-multiple-h1": "error",
      "markdown/no-reference-like-urls": "error",
      "markdown/no-reversed-media-syntax": "error",
      "markdown/no-space-in-emphasis": "error",
      "markdown/no-unused-definitions": "error",
      "markdown/require-alt-text": "error",
      "markdown/table-column-count": "error",
    },
  },

  // 💅 Prettier (must be last)
  // Disables all formatting rules that conflict with Prettier
  eslintConfigPrettier,
  {
    // Re-enable rules disabled by eslint-config-prettier that we still want enforced
    rules: {
      "@typescript-eslint/naming-convention": "off",
      "no-multiple-empty-lines": ["warn", { max: 2, maxBOF: 0, maxEOF: 1 }],
    },
  },
] as ConfigWithExtends[];
