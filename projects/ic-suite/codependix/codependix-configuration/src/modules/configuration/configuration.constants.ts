import { z } from "zod";

import type {
  CodependixExportTarget,
  CodependixGraphType,
} from "./configuration.types";

// 🔏 Private Constants

/** Rule selector; empty would silently match every node. */
const boundarySelectorSchema = z
  .object({
    id: z.array(z.string().min(1)).min(1).optional(),
    path: z.array(z.string().min(1)).min(1).optional(),
    project: z.array(z.string().min(1)).min(1).optional(),
    tags: z.array(z.string().min(1)).min(1).optional(),
  })
  .refine(
    (selector) => Object.values(selector).some((value) => value !== undefined),
    {
      message:
        "A selector needs at least one of id, path, project, or tags — otherwise nothing says which nodes it means.",
    },
  );

/** Validates the edge attributes a rule may narrow itself to. */
const boundaryEdgeSelectorSchema = z.object({
  implicit: z.boolean().optional(),
});

/** Validates one declared boundary rule, of either kind. */
const boundaryRuleSchema = z.union([
  z.object({
    edges: boundaryEdgeSelectorSchema.optional(),
    from: boundarySelectorSchema,
    kind: z.enum(["allow", "forbid"]),
    message: z.string().min(1).optional(),
    name: z.string().min(1),
    to: boundarySelectorSchema,
  }),
  z.object({
    kind: z.literal("acyclic"),
    message: z.string().min(1).optional(),
    name: z.string().min(1),
    nodes: boundarySelectorSchema.optional(),
  }),
]);

/** Validates `boundaries.fileImports` rules; cross-language edges cannot exist. */
const fileImportsBoundariesConfigurationSchema = z.object({
  python: z.array(boundaryRuleSchema).optional(),
  typescript: z.array(boundaryRuleSchema).optional(),
});

/** Validates every declared boundary rule, keyed by graph level. */
const boundariesConfigurationSchema = z.object({
  fileImports: fileImportsBoundariesConfigurationSchema.optional(),
  nestjsModules: z.array(boundaryRuleSchema).optional(),
  nxProjects: z.array(boundaryRuleSchema).optional(),
});

/** Validates how the NestJS module graph finds each application's root module. */
const nestjsModulesConfigurationSchema = z.object({
  rootModules: z
    .record(z.string(), z.object({ export: z.string(), file: z.string() }))
    .optional(),
});

// 🌎 Public Constants

/** Raised when the configuration path points to an unsupported file type. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unsupported configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}

/** Graph levels codependix can build. */
export const CODEPENDIX_GRAPH_TYPES = [
  "fileImports",
  "nestjsModules",
  "nxProjects",
] as const satisfies readonly CodependixGraphType[];

/** Export targets a graph type may be configured with, per project. */
export const CODEPENDIX_EXPORT_TARGETS = [
  "both",
  "json",
  "markdown",
  "none",
] as const satisfies readonly CodependixExportTarget[];

/** Extensions the configuration loader can read. */
export const SUPPORTED_CONFIGURATION_EXTENSIONS = new Set([
  ".cjs",
  ".cts",
  ".js",
  ".json",
  ".mjs",
  ".mts",
  ".ts",
]);

/** Export target applied to a graph type naming none. */
export const DEFAULT_EXPORT_TARGET: CodependixExportTarget = "none";

/** Markdown file an anchor-mode destination writes into when it names none. */
export const DEFAULT_MARKDOWN_PATH = "README.md";

/** Default project list; empty on purpose, never silently widened. */
export const DEFAULT_INCLUDE_GLOBS = [] as const;

/** Separates the entries of a `--projects` or `--tags` argument. */
export const SELECTION_SEPARATOR = ",";

/** Validates one graph type's export configuration. */
export const graphOutputSchema = z
  .object({
    json: z.object({ path: z.string().min(1) }).optional(),
    markdown: z
      .object({
        anchor: z.string().min(1).optional(),
        path: z.string().min(1).optional(),
      })
      .optional(),
    target: z.enum(CODEPENDIX_EXPORT_TARGETS).optional(),
  })
  .superRefine((output, context) => {
    const target = output.target ?? DEFAULT_EXPORT_TARGET;
    const needsJson = target === "both" || target === "json";
    const needsMarkdown = target === "both" || target === "markdown";

    if (needsJson && output.json === undefined) {
      context.addIssue({
        code: "custom",
        message: `A "${target}" export target needs a json destination.`,
      });
    }

    if (needsMarkdown && output.markdown === undefined) {
      context.addIssue({
        code: "custom",
        message: `A "${target}" export target needs a markdown destination.`,
      });
    }

    if (
      output.markdown !== undefined &&
      output.markdown.anchor === undefined &&
      output.markdown.path === undefined
    ) {
      context.addIssue({
        code: "custom",
        message:
          "A markdown destination needs an anchor, a path, or both — otherwise nothing names where the export goes.",
      });
    }
  });

/** Validates a project's `codependix.config.ts`, keyed by graph type. */
export const codependixProjectConfigurationSchema = z.object({
  fileImports: graphOutputSchema.optional(),
  nestjsModules: graphOutputSchema.optional(),
  nxProjects: graphOutputSchema.optional(),
});

/** Validates the Workspace Graph's exports; all three graph types accepted. */
export const workspaceConfigurationSchema = z.object({
  fileImports: graphOutputSchema.optional(),
  nestjsModules: graphOutputSchema.optional(),
  nxProjects: graphOutputSchema.optional(),
});

/** Validates a configuration file; unknown keys are stripped, not rejected. */
export const codependixConfigurationSchema = z.object({
  boundaries: boundariesConfigurationSchema.optional(),
  exclude: z.array(z.string()).optional(),
  include: z.array(z.string()).optional(),
  nestjsModules: nestjsModulesConfigurationSchema.optional(),
  projectConfigurationPath: z.string().min(1),
  projectGraph: z.string().optional(),
  projectTsconfigPath: z.string().min(1),
  workspace: workspaceConfigurationSchema.optional(),
});

/** `--check boundaries` fails the run on a rule-breaking edge. */
export const CHECK_BOUNDARIES = "boundaries";

/** `--check reports` fails the run on a stale export. */
export const CHECK_REPORTS = "reports";

/** Values `--check` accepts; `reports` matches the sibling tools' term. */
export const CHECK_NAMES = [CHECK_BOUNDARIES, CHECK_REPORTS];

/** How a `--check` value is written: one comma-separated set, no spaces needed. */
export const CHECK_SEPARATOR = ",";

/** Choices offered without a mode; never defaulted, avoiding silent no-ops. */
export const RUN_MODE_CHOICES = [
  CHECK_BOUNDARIES,
  CHECK_REPORTS,
  "write",
] as const;

/** Name a prompt uses for the value, in error messages. */
export const RUN_MODE_SUBJECT = "A run mode (--check or --write)";

// 🚨 Errors

/** Raised when an explicitly named configuration file does not exist. */
export class ConfigurationFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Configuration file not found: ${filePath}`);
    this.name = "ConfigurationFileNotFoundError";
  }
}

/**
 * Raised when no main configuration path was given.
 *
 * Names the surface the path should have come through — the command-line
 * flag, the executor option, or the plugin option — so the message tells the
 * caller which setting to fix rather than only that one is missing.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A configuration path is required, but the ${surface} named none: give it the path of the codependix configuration file.`,
    );
    this.name = "ConfigurationPathRequiredError";
  }
}

/**
 * Raised when no per-project configuration path was given.
 *
 * Names the setting that should have carried it, so the message says which
 * one to fix.
 */
export class ProjectConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A project configuration path is required, but the ${surface} named none: give it where each project's own codependix configuration file sits, relative to the project root.`,
    );
    this.name = "ProjectConfigurationPathRequiredError";
  }
}

/**
 * Raised when no per-project TypeScript configuration path was given.
 *
 * Names the setting that should have carried it, so the message says which
 * one to fix.
 */
export class ProjectTsconfigPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A project TypeScript configuration path is required, but the ${surface} named none: give it where each project's tsconfig file sits, relative to the project root.`,
    );
    this.name = "ProjectTsconfigPathRequiredError";
  }
}
