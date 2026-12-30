// 🏷️ Types

import type { PreparedValidationDocument } from "../template-discovery/template-discovery.types";
import type { ConformetryDifference } from "@conformetry/interface";

/** A validator for one format; supplies a descriptor and document comparison. */
export interface ConformetryLanguageValidator {
  readonly descriptor: LanguageValidatorDescriptor;
  /**
   * Compares one rendered template with its instance, returning every difference
   * and the weight asked of the instance. Only called for claimed extensions.
   */
  validateDocument(
    document: PreparedValidationDocument,
    python: PythonInterpreter,
  ): DocumentValidationResult;
}

/** One document's differences and the weight they were measured against. */
export interface DocumentValidationResult {
  /**
   * The instance text each placeholder value stood for, keyed by that value.
   * Absent when a language captures nothing.
   */
  readonly captures?: Readonly<Record<string, string>>;
  readonly differences: ConformetryDifference[];
  /** Combined weight of the template requirements this document imposes. */
  readonly totalWeight: number;
}

/** Any JSON value, used when structurally comparing two documents. */
export type JsonValue =
  | boolean
  | JsonValue[]
  | null
  | number
  | string
  | { [key: string]: JsonValue };

/** Identifies a language validator and declares which files it claims. */
export interface LanguageValidatorDescriptor {
  /** Human-readable summary shown in CLI help and reports. */
  readonly description?: string;
  /** Extensions this validator claims, including the leading dot. */
  readonly fileExtensions: readonly string[];
  /** Stable identifier, also usable as a `--languages` filter value. */
  readonly name: string;
}

/** How a validator that needs Python starts it. */
export interface PythonInterpreter {
  /** Shell command, which may hold arguments: `uv run python`. */
  readonly command: string;
  /** Where the command runs, so that it finds the workspace's environment. */
  readonly workingDirectory: string;
}

/** Arguments for resolving the Languages one validation run needs. */
export interface ResolveValidatorsArguments {
  /**
   * Every distinct file extension the run's templates declare, including the
   * leading dot. Extensions no Language claims are routed to the Fallback.
   */
  readonly extensions: string[];
}
