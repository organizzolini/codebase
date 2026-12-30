// 🏷️ Types

/** A template and the instance file it governs, rendered with substitutions. */
export interface PreparedValidationDocument {
  /** Basename of the instance file, used to pick a parser. */
  readonly filename: string;
  /** Verbatim contents of the instance file. */
  readonly instance: string;
  /** Absolute path to the instance file, used in error messages. */
  readonly instanceFilePath: string;
  /** Template contents after substitutions have been applied. */
  readonly renderedTemplate: string;
  /** Absolute path to the source template, used in error messages. */
  readonly templateFilePath: string;
}

/** One template: a directory of mustache files under the templates root. */
export interface TemplateDefinition {
  /** Absolute path to the template's own directory. */
  readonly directoryPath: string;
  /** Absolute paths of every file in the template, sorted. */
  readonly filePaths: string[];
  /** The template's directory name, used to identify it. */
  readonly name: string;
  /**
   * Every placeholder the template's files and paths interpolate. Read once
   * here, so validation knows which nothing supplied. Absent means none.
   */
  readonly placeholderNames?: string[];
  /**
   * Lowest conformance score an instance of this template may have, from the
   * generator that owns it. Undefined when the generator sets none.
   */
  readonly threshold?: number;
}

/** Names in template paths, each with those beneath; files have none. */
export type TemplateTree = Map<string, TemplateTree>;
