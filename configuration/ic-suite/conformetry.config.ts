import { z } from "zod";

import type { ConformetryGeneratorInputDefinition } from "@conformetry/interface";
import type { ConformetryNxConfiguration } from "@conformetry/nx";

/** A module, component or hook name. */
const UNIT_NAME = z.string().regex(/^[a-z0-9-]+$/u);

/** Names the unit a new one nests in. */
const PARENT_INPUT = UNIT_NAME.optional().describe(
  "Existing unit to nest the new one in, in kebab-case",
);

/** What a new entity calls and says about its table. */
const TABLE_INPUTS = {
  tableComment: z
    .string()
    // Written between double quotes, so nothing that would end or escape them.
    .regex(/^[^"\\\r\n]+$/u)
    .describe("What one row of the table is, without double quotes"),
  tableName: z
    .string()
    .regex(/^[a-z][a-z0-9_]*$/u)
    .describe("Table name in plural snake_case, such as calendar_events"),
};

/** Entity files left unchecked: abstract bases, views and single-table children. */
const EXCLUDED_ENTITY_FILES = [
  "projects/affirmancy/affirmancy-db/src/modules/grammar/modules/grammatical-axis/grammatical-axis.entities.ts",
  "projects/affirmancy/affirmancy-db/src/modules/grammar/modules/grammatical-axis/grammatical-example.entities.ts",
  "projects/affirmancy/affirmancy-db/src/modules/subject/modules/lookup-base/*",
  "projects/affirmancy/affirmancy-db/src/modules/subject/modules/subject/*",
  "projects/affirmancy/affirmancy-db/src/modules/subject/modules/symbolic/*",
  "projects/caelundas/caelundas-db/src/modules/database/modules/attribute/attribute-tree.entities.ts",
  "projects/caelundas/caelundas-db/src/modules/database/modules/calendar-event/modules/calendar-event-attribute/calendar-event-link.entities.ts",
  "projects/caelundas/caelundas-db/src/modules/database/modules/facet-entity/catalog-entity.entities.ts",
  "projects/caelundas/caelundas-db/src/modules/database/modules/facet-entity/facet-entity.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/catalog-entity/catalog-entity.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/tag/tag-tree.entities.ts",
  "projects/lexico/lexico-db/src/modules/dictionary/modules/form/modules/*/*.entities.ts",
  "projects/lexico/lexico-db/src/modules/dictionary/modules/inflection/*-inflection.entities.ts",
];

/** Entity files whose primary key is already the natural key. */
const NATURAL_PRIMARY_KEY_FILES = [
  // Conformetry names an entity by what a wildcard matched, so each pattern has one.
  "projects/caelundas/caelundas-db/src/modules/database/modules/calendar-event/modules/calendar-event-attribute/calendar-event-attribute*.entities.ts",
  "projects/caelundas/caelundas-db/src/modules/database/modules/constellation/constellation*.entities.ts",
  "projects/caelundas/caelundas-db/src/modules/database/modules/constellation/star*.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/number-entity/aliquot-edge*.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/number-entity/divisor-edge*.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/number-entity/number-entity*.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/number-entity/number-tag*.entities.ts",
  "projects/enumerrans/enumerrans-db/src/modules/database/modules/tag/*oeis-sequence*.entities.ts",
];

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

const generators: ConformetryNxConfiguration["generators"] = [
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
        patterns: ["projects/enumerrans/enumerrans-api"],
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
      workspaceRelativePrefix: z
        .string()
        .describe(
          "Relative climb from the project's folder back to the workspace root, e.g. ../../ two directories down",
        ),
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
        substitutions: { workspaceRelativePrefix: "../../../" },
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
        patterns: ["src/modules/*", "src/modules/**/modules/*"],
        tags: ["framework:nest-commander"],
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
        patterns: ["src/modules/*", "src/modules/**/modules/*"],
        tags: ["framework:nestjs", "language:graphql"],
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
        patterns: ["src/modules/*", "src/modules/**/modules/*"],
        tags: ["framework:nestjs", "language:graphql"],
      },
    ],
    name: "nestjs-graphql-module",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-graphql-module",
  },
  // A folder is measured against every template it fully matches, whatever its project's
  // tags, GraphQL entities included. Only generation supplies `project`, so validation asks
  // for the banner alone here and `nestjs-entity-file` asks for the TypeORM class.
  {
    description:
      "An entity module template — a folder holding one TypeORM entities file — for an existing NestJS database project",
    inputs: defineInputs({
      name: z.string().describe("Entity module name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
      ...TABLE_INPUTS,
    }),
    instances: [
      {
        patterns: ["src/modules/*", "src/modules/**/modules/*"],
        tags: ["framework:nestjs", "framework:typeorm"],
      },
    ],
    name: "nestjs-entity-module",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-entity-module",
  },
  {
    description:
      "A TypeORM entities file — one documented database entity with its table name, comment and natural key — added to an existing module of a NestJS database project",
    inputs: defineInputs({
      module: z.string().describe("Module to add the file to, in kebab-case"),
      name: z.string().describe("Entity name in kebab-case"),
      project: z.string().describe("Parent project name in kebab-case"),
      ...TABLE_INPUTS,
    }),
    instances: [
      {
        exclude: [...EXCLUDED_ENTITY_FILES, ...NATURAL_PRIMARY_KEY_FILES],
        patterns: ["src/modules/**/*.entities.ts"],
        tags: ["framework:nestjs", "framework:typeorm"],
      },
      {
        exclude: EXCLUDED_ENTITY_FILES,
        patterns: NATURAL_PRIMARY_KEY_FILES,
        substitutions: { naturalPrimaryKey: "true" },
      },
    ],
    name: "nestjs-entity-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/nestjs-entity-file",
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
          "src/modules/**/modules/*/*.service.ts",
          "src/modules/**/modules/*/*.service.unit.test.ts",
        ],
        tags: ["framework:nestjs"],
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
          "src/modules/**/modules/*/*.resolver.ts",
          "src/modules/**/modules/*/*.resolver.unit.test.ts",
        ],
        tags: ["framework:nestjs", "language:graphql"],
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
        patterns: ["src/modules/*", "src/modules/**/modules/*"],
        tags: ["framework:nestjs"],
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
      "A React component folder — the component and its unit test — under src/components of an existing React application, directly, or in a parent component",
    inputs: defineInputs({
      name: z.string().describe("Component name in kebab-case"),
      parent: PARENT_INPUT,
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["src/components/*", "src/components/**/components/*"],
        tags: ["framework:react", "type:application"],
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
          "src/components/*/!(*.test).tsx",
          "src/components/*/*.unit.test.tsx",
          "src/components/**/components/*/!(*.test).tsx",
          "src/components/**/components/*/*.unit.test.tsx",
        ],
        tags: ["framework:react", "type:application"],
      },
    ],
    name: "react-component-file",
    templatePath:
      "configuration/ic-suite/conformetry-templates/react-component-file",
  },
  {
    description:
      "A React hook folder — the hook, the result type it returns, and its unit test — in the component or hook that uses it, inside an existing React application",
    inputs: defineInputs({
      name: z
        .string()
        .regex(/^use-[a-z0-9-]+$/u)
        .describe("Hook name in kebab-case, starting with use-"),
      parent: UNIT_NAME.describe(
        "Component or hook that uses the new hook, in kebab-case",
      ),
      project: z.string().describe("Parent project name in kebab-case"),
    }),
    instances: [
      {
        patterns: ["src/components/**/hooks/use-+([a-z0-9-])"],
        tags: ["framework:react", "type:application"],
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
        patterns: ["src/components/**/hooks/*/use-+([a-z0-9-]).ts"],
        tags: ["framework:react", "type:application"],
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
        patterns: ["src/components/**/*.types.ts", "testing/**/*.types.ts"],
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
      "A utilities file and its unit test, only for functions no service or hook can hold: public functions, then private ones, added to an existing module, component, hook, or testing folder",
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
        patterns: ["src/components/**/*.utilities.ts"],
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
      path: z
        .string()
        .describe("URL path the route serves, e.g. /, /search, or /word/$id"),
      project: z.string().describe("Parent project name in kebab-case"),
      routerRelativePrefix: z
        .string()
        .default("../")
        .optional()
        .describe(
          "Relative climb from the route file to src/router, e.g. ../ for src/routes/ or ../../ for src/routes/<folder>/",
        ),
    }),
    instances: [
      {
        patterns: [
          "src/routes/!(__root|*.integration.test).tsx",
          "src/routes/*.integration.test.tsx",
        ],
        substitutions: {
          routerRelativePrefix: "../",
        },
        tags: ["framework:tanstack-start"],
      },
      {
        patterns: [
          "src/routes/*/!(*.integration.test).tsx",
          "src/routes/*/*.integration.test.tsx",
        ],
        substitutions: {
          routerRelativePrefix: "../../",
        },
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

export default { generators } satisfies ConformetryNxConfiguration;
