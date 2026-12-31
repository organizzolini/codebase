// 🏷️ Types

import type { FormatterAdapter } from "../generation/generation.types";
import type { Instance } from "../instance-discovery/instance-discovery.types";
import type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
  FileSystemAdapter,
} from "@conformetry/interface";

/** What wording a run that found no instance reads. */
export interface DescribeEmptySelectionArguments {
  readonly configuration: ConformetryConfiguration;
  readonly instanceGlobs: string[] | undefined;
  readonly selectedTemplates: ConformetryConfiguration | undefined;
}

/** A run that found no instance, which is no clean one. */
export interface EmptySelection {
  readonly kind: "empty";
  /** What to tell the reader, ready to print. */
  readonly message: string;
  /** Templates that locate their instances by tag, which a host without tags cannot. */
  readonly tagScopedNames: string[];
  /** The templates the run was narrowed to, none when it was not. */
  readonly templateNames: string[];
}

/** What a `generate` run wrote. */
export interface GeneratedRun {
  readonly generatedFilePaths: string[];
  readonly kind: "generated";
  readonly outputDirectoryPath: string;
  readonly templateName: string;
}

/** Arguments for rendering one configured template into one directory. */
export interface GenerateInstanceArguments {
  /** The configuration file that declared the generator, as the hooks see it. */
  readonly configurationPath: string;
  readonly definition: ConformetryGeneratorDefinition;
  readonly filesystem?: FileSystemAdapter | undefined;
  readonly formatter?: FormatterAdapter | undefined;
  readonly inputs: Record<string, string | undefined>;
  /** The directory the template is rendered into. */
  readonly instancePath: string;
  /** Inputs the definition marks optional, which substitute as empty when nobody supplied one. */
  readonly optionalInputNames?: readonly string[] | undefined;
  /** What the definition's template path is relative to. */
  readonly workingDirectory: string;
}

/** The outcome of a `generate` run. */
export type GenerateOutcome = GeneratedRun | RejectedRun;

/** Arguments for the `generate` run. */
export interface GenerateRunArguments {
  readonly configurationPath: string;
  readonly directory?: string | undefined;
  /** Existing unit under the directory to nest the new one in. */
  readonly parent?: string | undefined;
  /** The command line, unparsed, since a template's inputs are known only once it is chosen. */
  readonly rawArguments: string[];
  readonly template?: string | undefined;
  readonly workingDirectory: string;
}

/** Arguments for the `instances` listing. */
export interface ListInstancesArguments {
  readonly configurationPath: string;
  readonly json?: boolean | undefined;
  readonly templateNames?: string[] | undefined;
  readonly workingDirectory: string;
}

/** Arguments for the `templates` listing. */
export interface ListTemplatesArguments {
  readonly configurationPath: string;
  readonly instancePatterns?: string[] | undefined;
  readonly json?: boolean | undefined;
  readonly workingDirectory: string;
}

/** A run refused before it validated or wrote anything. */
export interface RejectedRun {
  readonly kind: "rejected";
  readonly rejection: RunRejection;
}

/** Why a run was refused: the input at fault and its reasons. */
export interface RunRejection {
  readonly kind: "command-line" | "configuration";
  readonly reasons: readonly string[];
}

/** Arguments for narrowing a run's instances. */
export interface SelectInstancesArguments {
  readonly configuration: ConformetryConfiguration;
  readonly instanceGlobs: string[] | undefined;
  readonly selectedTemplates: ConformetryConfiguration | undefined;
  readonly workingDirectory: string;
}

/** A judged validation run, with its report rendered and its failure worded. */
export interface ValidatedRun {
  readonly checkedCount: number;
  readonly failed: boolean;
  readonly failedCount: number;
  /** Names each failure; absent when the run passed. */
  readonly failureMessage: string | undefined;
  readonly kind: "validated";
  readonly report: string;
  readonly unmatchedCount: number;
}

/** Arguments for validating instances against the configured templates. */
export interface ValidateInstancesArguments {
  readonly configuration: ConformetryConfiguration;
  readonly instances: Instance[];
  readonly languageNames?: string[] | undefined;
  readonly threshold?: number | undefined;
  readonly workingDirectory: string;
}

/** The outcome of a `validate` run. */
export type ValidateOutcome = EmptySelection | RejectedRun | ValidatedRun;

/** Arguments for the `validate` run. */
export interface ValidateRunArguments {
  readonly configurationPath: string;
  readonly instanceGlobs?: string[] | undefined;
  readonly languageNames?: string[] | undefined;
  readonly templateNames?: string[] | undefined;
  readonly threshold?: number | undefined;
  readonly workingDirectory: string;
}
