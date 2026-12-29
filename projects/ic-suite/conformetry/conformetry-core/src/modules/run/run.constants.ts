import type { RejectedRun } from "./run.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Indent width for JSON listings, shared so every listing parses alike. */
export const JSON_INDENT = 2;

/** Reported when the configured globs find nothing. */
export const NO_INSTANCES_MESSAGE =
  "No instances were found. Check the instance globs in the configuration.";

/** Reported when a template filter matches no instance. */
export const NO_INSTANCE_MATCHES_MESSAGE =
  "No instance is explained by those templates.";

/** Reported when the configuration declares nothing to list. */
export const NO_TEMPLATES_MESSAGE =
  "No templates are declared in the configuration.";

/** Reported when a path filter matches no template. */
export const NO_TEMPLATE_MATCHES_MESSAGE =
  "No template explains those paths. Either they are not generated code, or they have drifted past recognition.";

/** Refuses the retired `--generator` flag, which commander would accept silently. */
export const REMOVED_GENERATOR_OPTION_MESSAGE =
  "--generator was removed. Pass --template instead: it is the word the configuration, the templates command, and the conformance report already use.";

/** Reported when a language filter leaves no file to compare. */
export const describeNothingCompared = (
  languageNames: readonly string[],
): string =>
  `No file is in the languages asked for (${languageNames.join(", ")}), so nothing was checked.`;

/** A run refused for what the user typed. */
export const rejectCommandLine = (reason: string): RejectedRun => ({
  kind: "rejected",
  rejection: { kind: "command-line", reasons: [reason] },
});

/** A run refused for a configuration that could not be loaded; the error names its file. */
export const rejectConfiguration = (error: unknown): RejectedRun => ({
  kind: "rejected",
  rejection: {
    kind: "configuration",
    reasons: [error instanceof Error ? error.message : String(error)],
  },
});

/** No template given or chosen; names are listed for non-interactive callers. */
export const rejectMissingTemplate = (
  availableTemplateNames: readonly string[],
): RejectedRun =>
  rejectCommandLine(
    `No template was selected. Pass --template. Available: ${availableTemplateNames.join(", ")}`,
  );

/** An unknown template name, so a run cannot pass vacuously. */
export const rejectUnknownTemplate = (args: {
  availableTemplateNames: readonly string[];
  templateName: string;
}): RejectedRun =>
  rejectCommandLine(
    `Unknown template "${args.templateName}". Available: ${args.availableTemplateNames.join(", ")}`,
  );
