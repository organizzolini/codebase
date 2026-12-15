import { z } from "zod";

import type { ProjectFieldPermission } from "./configuration.types";
import type {
  CallidescopeConfiguration,
  CallidescopeProjectConfiguration,
  CallidescopeProjectEntryPoints,
  CallidescopeProjectLimits,
  CallidescopeProjectWriteConfiguration,
  CallidescopeWriteConfiguration,
  RenderMarkdownOutput,
  WriteMarkdownOutput,
} from "@callidescope/interface";

// 🔐 Private Constants

// 🔒 Project Configuration

/** English list joiner; `Intl.ListFormat` needs no empty-case guard. */
const FIELD_LIST_FORMAT = new Intl.ListFormat("en", {
  style: "long",
  type: "conjunction",
});

/** Names a field adds; member fields are dotted, as `write.markdown`. */
const readPermittedNames = (args: {
  field: string;
  permission: ProjectFieldPermission | Record<string, ProjectFieldPermission>;
}): string[] => {
  if (typeof args.permission === "string") {
    return args.permission === "permitted" ? [args.field] : [];
  }

  return Object.entries(args.permission)
    .filter(([, member]) => member === "permitted")
    .map(([member]) => `${args.field}.${member}`);
};

/** Any function: Zod cannot describe callbacks, and parsing wraps them. */
const callbackSchema = <TCallback>(): z.ZodType<TCallback> =>
  z.custom<TCallback>((value) => typeof value === "function", {
    error: "Expected a function",
  });

/** Call-stack and React-tree limits, kept together for each project. */
const limitsSchema = z
  .strictObject({
    maximumCallableBreadth: z.number().int().positive().optional(),
    maximumCallableDepth: z.number().int().positive().optional(),
    maximumComponentBreadth: z.number().int().positive().optional(),
    maximumComponentDepth: z.number().int().positive().optional(),
    maximumDomBreadth: z.number().int().positive().optional(),
    maximumDomDepth: z.number().int().positive().optional(),
  })
  .optional();

const entryPointsSchema = z
  .strictObject({
    addresses: z.array(z.string()).optional(),
    decorators: z.array(z.string()).optional(),
    includeExportedFunctions: z.boolean().optional(),
    includeOrphans: z.boolean().optional(),
    includeTests: z.boolean().optional(),
  })
  .optional();

/** Marker-delimited markdown block, shared by `markdown` and `mermaid` destinations. */
const markdownDestinationSchema = z
  .strictObject({
    description: z.string().optional(),
    endMarker: z.string().optional(),
    heading: z.string().optional(),
    path: z.string(),
    previewCount: z.number().int().nonnegative().optional(),
    render: callbackSchema<RenderMarkdownOutput>().optional(),
    startMarker: z.string().optional(),
    writeBlock: callbackSchema<WriteMarkdownOutput>().optional(),
  })
  .optional();

const writeSchema = z
  .strictObject({
    json: z
      .strictObject({
        indentation: z.number().int().nonnegative().optional(),
        path: z.string(),
      })
      .optional(),
    markdown: markdownDestinationSchema,
    mermaid: markdownDestinationSchema,
  })
  .optional();

// 🔑 Public Constants

/** Extensions the configuration loader knows how to read. */
export const SUPPORTED_CONFIGURATION_EXTENSIONS = new Set([
  ".cjs",
  ".cts",
  ".js",
  ".json",
  ".jsonc",
  ".mjs",
  ".mts",
  ".ts",
]);

/** Directories no repository wants traced, kept out even when unmentioned. */
export const DEFAULT_EXCLUDE_GLOBS = [
  "**/.conformetry/**",
  "**/.nx/**",
  "**/coverage/**",
  "**/dist/**",
  "**/node_modules/**",
  "**/output/**",
] as const;

/** Frames a call stack may hold, counting its entry point. */
export const DEFAULT_MAXIMUM_DEPTH = 6;

/** Decorators whose methods a framework invokes, making them stack roots. */
export const DEFAULT_ENTRY_POINT_DECORATORS = [
  "Command",
  "Cron",
  "Delete",
  "Get",
  "Mutation",
  "OnEvent",
  "Option",
  "Patch",
  "Post",
  "Put",
  "Query",
  "ResolveField",
  "SubscribeMessage",
] as const;

/** Spaces used to indent the JSON report. */
export const DEFAULT_JSON_INDENTATION = 2;

/** What a run prints to standard output when nothing says otherwise. */
export const DEFAULT_OUTPUT_FORMAT = "markdown";

/** Heading the section embedded in a project README is written under. */
export const DEFAULT_PROJECT_README_HEADING = "## 🔬 Callidescope";

/** Whole-run markdown heading, level one: the block fills its file. */
export const DEFAULT_RUN_HEADING = "# 🔬 Callidescope";

/** Stacks a README section shows before the rest fold into a disclosure. */
export const DEFAULT_PREVIEW_COUNT = 3;

/** Opening anchor of the generated markdown block. */
export const DEFAULT_MARKDOWN_START_MARKER = "<!-- callidescope:start -->";

/** Closing anchor of the generated markdown block. */
export const DEFAULT_MARKDOWN_END_MARKER = "<!-- callidescope:end -->";

/** Whether a project may set each field. Keyed by interface. */
export const PROJECT_CONFIGURATION_FIELD_PERMISSIONS = {
  directories: "forbidden",
  entryPoints: "permitted",
  exclude: "permitted",
  excludeCallees: "forbidden",
  excludeFrom: "forbidden",
  limits: "permitted",
  projectConfigurationPath: "forbidden",
  projectTsconfigPath: "forbidden",
  write: {
    json: "forbidden",
    markdown: "permitted",
    mermaid: "permitted",
  },
} as const satisfies Record<
  keyof CallidescopeConfiguration,
  | ProjectFieldPermission
  | Record<keyof CallidescopeWriteConfiguration, ProjectFieldPermission>
>;

/** Fields classified per member. Derived, so it cannot drift. */
export const PROJECT_CONFIGURATION_NESTED_FIELD_NAMES = new Set(
  Object.entries(PROJECT_CONFIGURATION_FIELD_PERMISSIONS)
    .filter(([, permission]) => typeof permission !== "string")
    .map(([field]) => field),
);

/** Settable names by field; unknown names are refused. */
export const PROJECT_CONFIGURATION_PERMITTED_FIELD_NAMES = new Set(
  Object.entries(PROJECT_CONFIGURATION_FIELD_PERMISSIONS).flatMap(
    ([field, permission]) => readPermittedNames({ field, permission }),
  ),
);

/** Refusal-printed field names, derived so they cannot disagree. */
export const PROJECT_CONFIGURATION_PERMITTED_FIELDS = FIELD_LIST_FORMAT.format(
  PROJECT_CONFIGURATION_PERMITTED_FIELD_NAMES,
);

/** Required names, listed since types vanish at runtime. Presence only. */
export const PROJECT_CONFIGURATION_REQUIRED_FIELDS = {
  entryPoints: [
    "addresses",
    "decorators",
    "includeExportedFunctions",
    "includeOrphans",
    "includeTests",
  ],
  exclude: [],
  limits: ["maximumCallableBreadth", "maximumCallableDepth"],
  write: ["markdown", "mermaid"],
} as const satisfies Record<
  keyof Pick<
    CallidescopeProjectConfiguration,
    "entryPoints" | "exclude" | "limits" | "write"
  >,
  readonly string[]
> & {
  entryPoints: readonly (keyof CallidescopeProjectEntryPoints)[];
  exclude: readonly [];
  limits: readonly (keyof Pick<
    CallidescopeProjectLimits,
    "maximumCallableBreadth" | "maximumCallableDepth"
  >)[];
  write: readonly (keyof CallidescopeProjectWriteConfiguration)[];
};

/** Validates a configuration file; strict, so unknown fields are refused. */
export const callidescopeConfigurationSchema: z.ZodType<CallidescopeConfiguration> =
  z.strictObject({
    directories: z.array(z.string()).optional(),
    entryPoints: entryPointsSchema,
    exclude: z.array(z.string()).optional(),
    excludeCallees: z.array(z.string()).optional(),
    excludeFrom: z.array(z.string()).optional(),
    /** Renamed to `excludeCallees`. */
    ignoreCallees: z.never().optional(),
    limits: limitsSchema,
    /** Renamed to `write`. */
    output: z.never().optional(),
    projectConfigurationPath: z.string().min(1).optional(),
    projectTsconfigPath: z.string().min(1).optional(),
    write: writeSchema,
  });

// 🚨 Errors
