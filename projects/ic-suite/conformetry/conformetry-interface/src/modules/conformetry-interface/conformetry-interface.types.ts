// 🏷️ Types

/** The loaded config: the generators, and what applies to all of them. */
export interface ConformetryConfiguration {
  generators: ConformetryGeneratorDefinition[];
  python?: ConformetryPythonOptions | undefined;
}

/** A conformance error from any validator, rendered by `ReportingService`. */
export interface ConformetryDifference {
  /** Actual value found in the instance (populated for value-mismatch differences). */
  readonly actual?: string;
  /** Category of missing element. */
  readonly differenceType: ConformetryDifferenceType;
  /** Snippet of the template content that should be present in the instance. */
  readonly expected?: string;
  /** One-line actionable suggestion for the reader (human or coding agent). */
  readonly fix: string;
  /** 1-based column number in the instance file where the error was detected. */
  readonly instanceColumn?: number;
  /** 1-based line number in the instance file where the error was detected. */
  readonly instanceLine?: number;
  /** JSON dot-notation path in the instance document, e.g. `"scripts.build[0]"`. */
  readonly instancePath?: string;
  /**
   * File format of the validator that produced this error.
   * Absent for `"file"` and `"directory"` differences.
   */
  readonly language?: ConformetryDifferenceLanguage;
  /** Short human-readable description of what is missing. */
  readonly message: string;
  /** 1-based column number in the rendered template that defines the requirement. */
  readonly templateColumn?: number;
  /** 1-based line number in the rendered template that defines the requirement. */
  readonly templateLine?: number;
  /** JSON dot-notation path in the template document. */
  readonly templatePath?: string;
  /**
   * Requirements this finding stands for: a missing class covers its whole
   * subtree, a missing import only itself. Defaults to 1.
   */
  readonly weight?: number;
}

/** Validator's language or format; absent for `"file"` and `"directory"` errors. */
export type ConformetryDifferenceLanguage =
  | "javascript"
  | "json"
  | "markdown"
  | "python"
  | "text"
  | "typescript";

/** What failed; `"placeholder"` is unrevealed, `"unchecked"` could not be compared. */
export type ConformetryDifferenceType =
  | "code"
  | "comment"
  | "directory"
  | "file"
  | "instance"
  | "placeholder"
  | "unchecked";
// 🏷️ Types

/** One generator, with the template it renders and the instances it governs. */
export interface ConformetryGeneratorDefinition {
  description?: string | undefined;
  /**
   * Functions run around generation: `preGenerate` before writing, `postGenerate`
   * after rendering. Left off when a generator declares none.
   */
  hooks?: GeneratorHooks | undefined;
  /** Values substituted into the template, each a JSON Schema fragment. */
  inputs: Record<string, ConformetryGeneratorInputDefinition>;
  /**
   * Where this generator's output already lives. Validation expands these to
   * find what to check; generation reads them to place new instances.
   */
  instances: ConformetryInstanceGroup[];
  name: string;
  /** The template folder, relative to the workspace root. */
  templatePath: string;
  /**
   * Lowest passing conformance score, 0 to 1. Unset rather than defaulted, so a
   * run-level `--threshold` can still apply.
   */
  threshold?: number | undefined;
}

/** One configurable input, expressed as a JSON Schema fragment. */
export type ConformetryGeneratorInputDefinition = Record<string, unknown>;

/** Instance globs, and the substitutions their template renders with. */
export interface ConformetryInstanceGroup {
  /**
   * Workspace-relative globs naming paths that are never instances, such as
   * vendored shadcn components. Applies whether or not the group has tags.
   */
  exclude?: string[] | undefined;
  /**
   * Globs locating this group's instances, workspace-relative unless a host
   * resolves `tags` against each selected host. A group with only `tags` selects
   * without locating.
   */
  patterns?: string[] | undefined;
  /**
   * Values for every placeholder the template uses. A missing one renders as
   * empty rather than failing, so it is a silent hole.
   */
  substitutions?: Record<string, string> | undefined;
  /**
   * Labels selecting the hosts this group applies to, carried uninterpreted
   * here; `conformetry-nx` reads them as Nx project tags. No tags means everywhere.
   */
  tags?: string[] | undefined;
  /**
   * Lowest passing score for this group's instances, overriding the generator's
   * threshold. It lets one directory migrate at a lower bar.
   */
  threshold?: number | undefined;
}

/** How Python files are checked. */
export interface ConformetryPythonOptions {
  /**
   * Shell command starting the interpreter, run in the working directory, such
   * as `uv run python`. `python3` when left out.
   */
  command?: string | undefined;
}

/**
 * A directory entry read from the source template tree.
 */
export interface DirectoryEntry {
  isDirectory: boolean;
  name: string;
}

/** Filesystem operations, letting a virtual host like Nx's `Tree` skip disk. */
export interface FileSystemAdapter {
  listDirectory(directoryPath: string): Promise<DirectoryEntry[]>;
  makeDirectory(directoryPath: string): Promise<void>;
  readFile(filePath: string): Promise<string>;
  writeFile(filePath: string, content: string): Promise<void>;
}

/**
 * Generator metadata and runtime configuration.
 */
export interface GeneratorDefinition {
  description?: string;
  hooks?: GeneratorHooks;
  name: string;
  templateDirectoryPath: string;
}

/**
 * A generator hook function.
 */
export type GeneratorHook = (
  context: GeneratorHookContext,
) => Promise<void> | void;

/**
 * Data exposed to generator hooks.
 */
export interface GeneratorHookContext {
  /**
   * Absolute directory of the configuration file that declared the generator.
   * Hooks build paths belonging to the configuration here, not to the instance.
   */
  configurationDirectoryPath: string;
  definition: GeneratorDefinition;
  /**
   * The adapter the run reads and writes through. A hook writing here lands
   * wherever the host writes: disk, or a virtual tree under Nx.
   */
  filesystem: FileSystemAdapter;
  generatedFilePaths: string[];
  input: Record<string, string>;
  outputDirectoryPath: string;
  substitutions: Record<string, string>;
}

/**
 * Generator lifecycle hooks.
 */
export interface GeneratorHooks {
  postGenerate?: GeneratorHook | undefined;
  preGenerate?: GeneratorHook | undefined;
}

/** How well a matched instance honours its template, shared across layers. */
export interface InstanceScore {
  /** Combined weight of the requirements this instance failed. */
  readonly failedWeight: number;
  readonly instancePath: string;
  /** Whether the score reached the threshold that applies to this instance. */
  readonly ok: boolean;
  /** Share of the template's requirements honoured, from 0 to 1. */
  readonly score: number;
  readonly templateName: string;
  /** The threshold that applied, after resolving every level. */
  readonly threshold: number;
  /** Combined weight of the requirements that were checked. */
  readonly totalWeight: number;
}
// 🏷️ Types

/** An instance on disk, with the templates that explain it. */
export interface InventoriedInstance {
  /** Where the instance is, including its name. */
  readonly path: string;
  /** Templates that explain this instance, best fit first. */
  readonly templates: InventoriedPairing[];
}

/** Fit between a template and instance: file overlap, not conformance. */
export interface InventoriedPairing {
  readonly matchedFileCount: number;
  /** Share of the template's files the instance already has, 0 to 1. */
  readonly matchRatio: number;
  /** The other side of the pairing — a template name or an instance path. */
  readonly name: string;
  readonly templateFileCount: number;
}

/** One declared template, paired with the instances it explains. */
export interface InventoriedTemplate {
  readonly description: string;
  /** Instances this template explains, empty when nothing matched it. */
  readonly instances: InventoriedPairing[];
  readonly name: string;
  readonly templatePath: string;
}

// 🏷️ Types

/** Run-level figures summed across every scored instance. */
export interface RunTotal {
  /** Combined weight of every failed requirement across the run. */
  readonly failedWeight: number;
  /** Share of the run's requirements honoured, from 0 to 1. */
  readonly score: number;
  /** Combined weight of every requirement checked across the run. */
  readonly totalWeight: number;
}

/** A file result with the figures the report prints beside it. */
export interface ScoredFileResult extends ValidationFileResult {
  /** Combined weight of the findings this file reports. */
  readonly failedWeight: number;
  /** Share of the file's requirements it honoured, from 0 to 1. */
  readonly score: number;
}

/** Errors found in one instance file, for a per-file report heading. */
export interface ValidationFileResult {
  readonly differences: ConformetryDifference[];
  readonly filename: string;
  readonly instanceFilePath: string;
  readonly templateFilePath: string;
  /** Combined weight of the template requirements checked in this file. */
  readonly totalWeight: number;
}
