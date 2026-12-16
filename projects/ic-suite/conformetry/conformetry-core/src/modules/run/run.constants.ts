import { missingDirectoryError } from "@conformetry/input";
import { InputError } from "@conformetry/interface";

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

/** A run with no output directory; names the generator that was asked for. */
export class MissingDirectoryError extends Error {
  public constructor(generatorName: string) {
    super(missingDirectoryError({ generatorName }).message);
    this.generatorName = generatorName;
    this.name = "MissingDirectoryError";
  }

  public readonly generatorName: string;
}

/** The retired `--generator` flag, which commander would accept silently. */
export class RemovedGeneratorOptionError extends Error {
  public constructor() {
    super(
      "--generator was removed. Pass --template instead: it is the word the configuration, the templates command, and the conformance report already use.",
    );
    this.name = "RemovedGeneratorOptionError";
  }
}

/** An unknown template name, so a run cannot pass vacuously. */
export class UnknownTemplateError extends Error {
  public constructor(args: {
    availableTemplateNames: readonly string[];
    templateName: string;
  }) {
    super(
      `Unknown template "${args.templateName}". Available: ${args.availableTemplateNames.join(", ")}`,
    );
    this.templateName = args.templateName;
    this.name = "UnknownTemplateError";
  }

  public readonly templateName: string;
}

/** No template given or chosen; names are listed for non-interactive callers. */
export const missingTemplateError = (
  availableTemplateNames: readonly string[],
): InputError =>
  new InputError(
    `No template was selected. Pass --template. Available: ${availableTemplateNames.join(", ")}`,
  );
