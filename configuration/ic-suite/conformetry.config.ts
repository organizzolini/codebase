import { z } from "zod";

import type { ConformetryGeneratorInputDefinition } from "@conformetry/configuration";
import type { ConformetryNxConfiguration } from "@conformetry/nx";

// A topic folder or an old-style nest would score as a unit under the nested
// patterns, so every nested pattern sits behind this tag, which a project gains
// when it adopts the layout. Both go with the topic-folder shape.

/** Opts a project into the nested layout. */
const NESTED_LAYOUT_TAG = "layout:nested";

/** Names the unit a new one nests in. */
const PARENT_INPUT = z
  .string()
  .regex(/^[a-z0-9-]+$/u)
  .optional()
  .describe("Existing unit to nest the new one in, in kebab-case");

export const CONFORMETRY_PATTERNS = [
  "configuration/ic-suite/conformetry.config.ts",
  "configuration/ic-suite/conformetry-templates/**",
] as const;

/**
 * Converts a Zod shape into the JSON Schema fragments conformetry reads as a
 * generator's inputs. A `.optional()` field becomes an optional input.
 */
function defineInputs(
  shape: z.ZodRawShape,
): Record<string, ConformetryGeneratorInputDefinition> {
  const schema = z.toJSONSchema(z.object(shape));
  const properties = schema.properties;
  const requiredNames = schema.required ?? [];

  if (properties === undefined) {
    return {};
  }

  const inputs: Record<string, ConformetryGeneratorInputDefinition> = {};

  for (const [name, definition] of Object.entries(properties)) {
    if (typeof definition === "object") {
      inputs[name] = requiredNames.includes(name)
        ? definition
        : { ...definition, optional: true };
    }
  }

  return inputs;
}

const conformetryConfiguration: ConformetryNxConfiguration = [
  // Groups without tags are plain workspace globs — the form a host with no
  // project graph writes, and the right one where the set of projects is not a
  // shape a tag describes.
  {
    description:
      "A standalone Python application template with a Jupyter notebook entry point, pytest/pyright/ruff tooling, and a shared uv workspace venv",
    inputs: defineInputs({
      description: z.string().describe("Application description"),
      name: z.string().describe("Application name in kebab-case"),
    }),
    // No project uses this template today: affirmancy, the last Python application,
    // moved to TypeScript. The template stays for the next Python application.
    instances: [],
    name: "jupyter-notebook-application",
    templatePath:
      "configuration/ic-suite/conformetry-templates/jupyter-notebook-application",
  },
  {
    description:
      "A standalone NestJS CLI application template built on nest-commander, for a new command-line tool in projects/",
    inputs: defineInputs({
      name: z.string().describe("Project name (kebab-case)"),
      type: z
        .string()
        .describe(
          "Directory the project nests under, with a trailing slash: empty at the workspace root, projects/, a domain folder such as projects/lexico/, or a deeper nesting such as projects/ic-suite/callidescope/",
        ),
      workspaceRelativePrefix: z
        .string()
        .describe(
          "Relative climb from the project root back to the workspace root, e.g. ../.. two directories down or ../../../../ four directories down",
        ),
    }),
    instances: [
      {
        patterns: ["projects/ic-suite/callidescope/callidescope-cli"],
        substitutions: {
          type: "projects/ic-suite/callidescope/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: ["projects/ic-suite/codependix/codependix-cli"],
        substitutions: {
          type: "projects/ic-suite/codependix/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: ["projects/ic-suite/codometer/codometer-cli"],
        substitutions: {
          type: "projects/ic-suite/codometer/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: ["projects/ic-suite/coinagerie/coinagerie-cli"],
        substitutions: {
          type: "projects/ic-suite/coinagerie/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: ["projects/ic-suite/conformetry/conformetry-cli"],
        substitutions: {
          type: "projects/ic-suite/conformetry/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: ["projects/common/interface"],
        substitutions: {
          type: "projects/common/",
          workspaceRelativePrefix: "../../../",
        },
      },
      {
        patterns: ["compliance"],
        substitutions: {
          type: "",
          workspaceRelativePrefix: "../",
        },
      },
    ],
    name: "nestjs-command-project",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-command-project",
  },
  {
    description:
      "A standalone NestJS GraphQL API application template, for a new backend service exposing a GraphQL schema over HTTP",
    inputs: defineInputs({
      name: z.string().describe("Application name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["projects/caelundas/caelundas-api"],
      },
      {
        patterns: ["projects/lexico/lexico-api"],
      },
    ],
    name: "nestjs-graphql-application",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-graphql-application",
  },
  {
    description:
      "A standalone NestJS TypeORM package template for shared entities and migrations, with a generated entity relationship diagram",
    inputs: defineInputs({
      name: z
        .string()
        .regex(/^[a-z0-9-]+-db$/u)
        .describe("Database project name, ending in -db"),
      directory: z
        .string()
        .describe(
          "Parent directory of the database project, relative to the workspace root",
        ),
    }),
    instances: [
      {
        exclude: ["projects/**/node_modules/**"],
        patterns: ["projects/**/*-db"],
      },
    ],
    name: "nestjs-database-project",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-database-project",
  },
  {
    description:
      "A standalone NestJS library package template for internal workspace code shared across projects, with no CLI entry point or HTTP server",
    inputs: defineInputs({
      name: z.string().describe("Project name (kebab-case)"),
      type: z
        .string()
        .describe(
          "Directory the project nests under, with a trailing slash: empty at the workspace root, projects/, a domain folder such as projects/lexico/, or a deeper nesting such as projects/ic-suite/callidescope/",
        ),
      workspaceRelativePrefix: z
        .string()
        .describe(
          "Relative climb from the project root back to the workspace root, e.g. ../.. two directories down or ../../../../ four directories down",
        ),
    }),
    instances: [
      {
        patterns: [
          "projects/ic-suite/callidescope/callidescope-!(agents|cli|examples)",
        ],
        substitutions: {
          type: "projects/ic-suite/callidescope/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: [
          "projects/ic-suite/codependix/codependix-!(agents|cli|examples)",
        ],
        substitutions: {
          type: "projects/ic-suite/codependix/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: [
          "projects/ic-suite/codometer/codometer-!(agents|cli|examples)",
        ],
        substitutions: {
          type: "projects/ic-suite/codometer/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: [
          "projects/ic-suite/coinagerie/coinagerie-!(agents|cli|examples)",
        ],
        substitutions: {
          type: "projects/ic-suite/coinagerie/",
          workspaceRelativePrefix: "../../../../",
        },
      },
      {
        patterns: [
          "projects/ic-suite/conformetry/conformetry-!(agents|cli|examples)",
        ],
        substitutions: {
          type: "projects/ic-suite/conformetry/",
          workspaceRelativePrefix: "../../../../",
        },
      },
    ],
    name: "nestjs-service-project",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-service-project",
  },
  {
    description:
      "A standalone TanStack Start web application template — server rendering, file-based routes, Tailwind CSS, and Vitest — for a new frontend in projects/",
    inputs: defineInputs({
      name: z.string().describe("Application name in kebab-case"),
    }),
    // Where existing applications live is also where a new one may be
    // generated. The template reaches the shared configuration by package name,
    // so it states no climb back to the workspace root and no group has to.
    instances: [
      {
        // The `node_modules` links would otherwise be followed back to the
        // packages they point at.
        exclude: ["projects/**/node_modules/**"],
        patterns: ["projects/**/*-web"],
      },
    ],
    name: "tanstack-application",
    templatePath:
      "configuration/ic-suite/conformetry-templates/tanstack-application",
  },

  // Groups with tags pick the projects the template suits — which is what
  // `nx g` prompts with — and read their globs inside each one, so where a
  // generator belongs is stated exactly once.
  {
    description:
      "A nest-commander command module template — command, module, and unit test — for an existing NestJS command-line project",
    inputs: defineInputs({
      name: z.string().describe("Module name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["src/modules/*"],
        tags: ["framework:nest-commander"],
      },
      {
        patterns: ["src/modules/**/modules/*"],
        tags: ["framework:nest-commander", NESTED_LAYOUT_TAG],
      },
    ],
    name: "nestjs-command-module",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-command-module",
  },
  {
    description:
      "A GraphQL dataloader module template — dataloader, module, types, and unit test — for batching lookups inside an existing NestJS project",
    inputs: defineInputs({
      name: z.string().describe("Module name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["src/modules/*"],
        tags: ["framework:nestjs", "language:graphql"],
      },
      {
        patterns: ["src/modules/**/modules/*"],
        tags: ["framework:nestjs", "language:graphql", NESTED_LAYOUT_TAG],
      },
    ],
    name: "nestjs-dataloader-module",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-dataloader-module",
  },
  {
    description:
      "A GraphQL module template — resolver, entities, factories, and unit test — for an existing NestJS project",
    inputs: defineInputs({
      name: z.string().describe("Module name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["src/modules/*"],
        tags: ["framework:nestjs", "language:graphql"],
      },
      {
        patterns: ["src/modules/**/modules/*"],
        tags: ["framework:nestjs", "language:graphql", NESTED_LAYOUT_TAG],
      },
    ],
    name: "nestjs-graphql-module",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-graphql-module",
  },
  {
    description:
      "A service and unit test file template for an existing NestJS module, without the surrounding module files",
    inputs: defineInputs({
      module: z.string().describe("Target module name in kebab-case"),
      name: z.string().describe("Service name in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: [
          "src/modules/*/*.service.ts",
          "src/modules/*/*.service.unit.test.ts",
        ],
        tags: ["framework:nestjs"],
      },
      {
        patterns: [
          "src/modules/**/modules/*/*.service.ts",
          "src/modules/**/modules/*/*.service.unit.test.ts",
        ],
        tags: ["framework:nestjs", NESTED_LAYOUT_TAG],
      },
    ],
    name: "nestjs-service-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-service-file",
  },
  {
    description:
      "A resolver and unit test file template for an existing NestJS module, without the surrounding module files",
    inputs: defineInputs({
      module: z.string().describe("Target module name in kebab-case"),
      name: z.string().describe("Resolver name in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: [
          "src/modules/*/*.resolver.ts",
          "src/modules/*/*.resolver.unit.test.ts",
        ],
        tags: ["framework:nestjs", "language:graphql"],
      },
      {
        patterns: [
          "src/modules/**/modules/*/*.resolver.ts",
          "src/modules/**/modules/*/*.resolver.unit.test.ts",
        ],
        tags: ["framework:nestjs", "language:graphql", NESTED_LAYOUT_TAG],
      },
    ],
    name: "nestjs-resolver-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-resolver-file",
  },
  {
    description:
      "A plain service module template — module, service, and unit test — for an existing NestJS project",
    inputs: defineInputs({
      name: z.string().describe("Module name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["src/modules/*"],
        tags: ["framework:nestjs"],
      },
      {
        patterns: ["src/modules/**/modules/*"],
        tags: ["framework:nestjs", NESTED_LAYOUT_TAG],
      },
    ],
    name: "nestjs-service-module",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-service-module",
  },
  // The extglob in each frontend source pattern keeps a test file from being read as an
  // instance named after itself. Instances match the template their files fit, so a route's
  // test is `.integration.test.tsx` and `index.tsx` fits only its own template.
  {
    description:
      "A React component folder — the component and its unit test — under src/components of an existing React application, directly, in a topic folder, or in a parent component",
    inputs: defineInputs({
      name: z.string().describe("Component name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        // A topic folder's component folder, not a nested layout's files, `components`, or `hooks`.
        patterns: ["src/components/*/!(components|hooks|*.*)"],
        tags: ["framework:react", "type:application"],
      },
      {
        patterns: ["src/components/*", "src/components/**/components/*"],
        tags: ["framework:react", "type:application", NESTED_LAYOUT_TAG],
      },
    ],
    name: "react-component-folder",
    templatePath:
      "configuration/ic-suite/conformetry-templates/react-component-folder",
  },
  {
    description:
      "A React component and its unit test, added to an existing component folder of a React application",
    inputs: defineInputs({
      module: z
        .string()
        .describe("Component folder to add the component to, in kebab-case"),
      name: z.string().describe("Component name in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: [
          "src/components/*/*/!(*.test).tsx",
          "src/components/*/*/*.unit.test.tsx",
        ],
        tags: ["framework:react", "type:application"],
      },
      {
        patterns: [
          "src/components/*/!(*.test).tsx",
          "src/components/*/*.unit.test.tsx",
          "src/components/**/components/*/!(*.test).tsx",
          "src/components/**/components/*/*.unit.test.tsx",
        ],
        tags: ["framework:react", "type:application", NESTED_LAYOUT_TAG],
      },
    ],
    name: "react-component-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/react-component-file",
  },
  {
    description:
      "A React hook folder — the hook, the result type it returns, and its unit test — in src/hooks of an existing React application, directly, in one grouping folder (src/hooks/<group>/), or in a parent hook or component",
    inputs: defineInputs({
      name: z
        .string()
        .regex(/^use-[a-z0-9-]+$/u)
        .describe("Hook name in kebab-case, starting with use-"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        // The glob with a `*` comes first: generation reads the scope folder
        // from the static segments before the first one.
        patterns: [
          "src/hooks/*/use-+([a-z0-9-])",
          "src/hooks/use-+([a-z0-9-])",
        ],
        tags: ["framework:react", "type:application"],
      },
      {
        patterns: [
          "src/hooks/**/hooks/use-+([a-z0-9-])",
          "src/components/**/hooks/use-+([a-z0-9-])",
        ],
        tags: ["framework:react", "type:application", NESTED_LAYOUT_TAG],
      },
    ],
    name: "react-hook-folder",
    templatePath:
      "configuration/ic-suite/conformetry-templates/react-hook-folder",
  },
  {
    description:
      "A React hook, the result type it returns, and its unit test, added to an existing hook folder of a React application",
    inputs: defineInputs({
      module: z
        .string()
        .describe("Hook folder to add the hook to, in kebab-case"),
      name: z
        .string()
        .regex(/^use-[a-z0-9-]+$/u)
        .describe("Hook name in kebab-case, starting with use-"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: [
          "src/hooks/*/use-+([a-z0-9-]).ts",
          "src/hooks/*/*/use-+([a-z0-9-]).ts",
        ],
        tags: ["framework:react", "type:application"],
      },
      {
        patterns: [
          "src/hooks/**/hooks/*/use-+([a-z0-9-]).ts",
          "src/components/**/hooks/*/use-+([a-z0-9-]).ts",
        ],
        tags: ["framework:react", "type:application", NESTED_LAYOUT_TAG],
      },
    ],
    name: "react-hook-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/react-hook-file",
  },
  {
    description:
      "A types file — the section banner for the types a module, component, hook, or testing folder declares — added to an existing folder",
    inputs: defineInputs({
      module: z.string().describe("Folder to add the file to, in kebab-case"),
      name: z.string().describe("File name stem in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        exclude: ["**/examples/**"],
        patterns: ["src/modules/**/*.types.ts", "testing/**/*.types.ts"],
        tags: ["framework:nestjs"],
      },
      {
        exclude: ["**/examples/**"],
        patterns: [
          "src/components/**/*.types.ts",
          "src/hooks/**/*.types.ts",
          "testing/**/*.types.ts",
        ],
        tags: ["framework:react"],
      },
      {
        patterns: ["projects/common/testing/src/modules/**/*.types.ts"],
      },
    ],
    name: "typescript-types-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/typescript-types-file",
  },
  {
    description:
      "A constants file — the private then public constants a module, component, hook, or testing folder declares — added to an existing folder",
    inputs: defineInputs({
      module: z.string().describe("Folder to add the file to, in kebab-case"),
      name: z.string().describe("File name stem in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        exclude: ["**/examples/**"],
        patterns: [
          "src/modules/**/*.constants.ts",
          "testing/**/*.constants.ts",
        ],
        tags: ["framework:nestjs"],
      },
      {
        exclude: ["**/examples/**"],
        patterns: [
          "src/components/**/*.constants.ts",
          "src/hooks/**/*.constants.ts",
          "testing/**/*.constants.ts",
        ],
        tags: ["framework:react"],
      },
      {
        patterns: ["projects/common/testing/src/modules/**/*.constants.ts"],
      },
    ],
    name: "typescript-constants-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/typescript-constants-file",
  },
  {
    description:
      "A utilities file and its unit test — public functions, then private ones — added to an existing module, component, hook, or testing folder",
    inputs: defineInputs({
      module: z.string().describe("Folder to add the file to, in kebab-case"),
      name: z.string().describe("File name stem in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        exclude: ["**/examples/**"],
        patterns: ["src/modules/**/*.utilities.ts"],
        tags: ["framework:nestjs"],
      },
      {
        exclude: ["**/examples/**"],
        patterns: [
          "src/components/**/*.utilities.ts",
          "src/hooks/**/*.utilities.ts",
        ],
        tags: ["framework:react"],
      },
      {
        patterns: ["projects/common/testing/src/modules/**/*.utilities.ts"],
      },
    ],
    name: "typescript-utilities-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/typescript-utilities-file",
  },
  {
    description:
      "A TanStack Start file route and integration test template — the route and the page it renders — for an existing TanStack Start project",
    inputs: defineInputs({
      name: z
        .string()
        .describe(
          "Route file stem as TanStack Router names it, e.g. index, search, or word.$id",
        ),
      project: z.string().describe("Parent project name in kebab-case"),
      path: z
        .string()
        .describe("URL path the route serves, e.g. /, /search, or /word/$id"),
    }),
    instances: [
      {
        patterns: [
          "src/routes/!(__root|*.integration.test).tsx",
          "src/routes/*.integration.test.tsx",
        ],
        tags: ["framework:tanstack-start"],
      },
    ],
    name: "tanstack-route",
    templatePath: "configuration/ic-suite/conformetry-templates/tanstack-route",
  },
  {
    description:
      "A TanStack Start server function module template — GET and POST server functions, their schemas, and types — for an existing TanStack Start project",
    inputs: defineInputs({
      name: z.string().describe("Module name in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      { patterns: ["src/modules/*"], tags: ["framework:tanstack-start"] },
    ],
    name: "tanstack-server-function",
    templatePath:
      "configuration/ic-suite/conformetry-templates/tanstack-server-function",
  },
];

export default conformetryConfiguration;
