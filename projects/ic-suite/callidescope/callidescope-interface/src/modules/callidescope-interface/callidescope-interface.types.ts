// 🏷️ Types

/** A callable and the distinct callables it calls directly, unfiltered. */
export interface CallableBreadthReport {
  readonly breadth: number;
  readonly callees: readonly WideCallableCallee[];
  readonly displayName: string;
  readonly id: CallableId;
  readonly location: SourceLocation;
  /** Absent when the checker could not resolve a signature. */
  readonly signature: CallableSignature | undefined;
}

/** The direct callees and direct callers of one addressed callable. */
export interface CallableDirectCalls {
  readonly callees: readonly CallableReference[];
  readonly callers: readonly CallableReference[];
}

/** What the documentation comment above a callable says. */
export interface CallableDocumentation {
  readonly isDeprecated: boolean;
  /** The comment's prose in full, newlines collapsed. Empty when it is all tags. Never shortened. */
  readonly summary: string;
  /** Tag names present, without the leading `@`, in source order. */
  readonly tags: readonly string[];
}

/** Stable id: workspace path and byte offset; lines can be shared. */
export type CallableId = string;

/** One parameter of a callable, as the type checker renders it. */
export interface CallableParameter {
  /** True for a parameter with a `?` or a default value. */
  readonly isOptional: boolean;
  readonly isRest: boolean;
  readonly name: string;
  readonly type: string;
}

/** One callable named alongside where it is declared. */
export interface CallableReference {
  readonly displayName: string;
  readonly id: CallableId;
  readonly location: SourceLocation;
}

/** What a callable takes and gives back. */
export interface CallableSignature {
  readonly parameters: readonly CallableParameter[];
  readonly returnType: string;
  /** The whole signature on one line, as TypeScript writes it. Kept because it renders destructured parameters better than the parts. */
  readonly text: string;
}

/** One simple path traced above or below an addressed callable. */
export interface CallAddressStack {
  readonly frames: readonly StackFrame[];
  /** True when a frame on this path holds an unresolved call, so the path is a floor rather than the full picture. */
  readonly isLowerBound: boolean;
}

/** Every path traced in one direction, and whether the walk was capped. */
export interface CallAddressTreeResult {
  readonly stacks: readonly CallAddressStack[];
  /** True when `MAXIMUM_CALL_ADDRESS_STACKS` was reached before the walk finished. */
  readonly truncated: boolean;
}

/** Everything one callidescope run produced. */
export interface CallGraphResult {
  readonly deepStacks: readonly DeepStackFinding[];
  /** One report per project traced, in the order projects were discovered. */
  readonly projects: readonly ProjectReport[];
  readonly reactResults: readonly ReactResult[];
  readonly summary: CallGraphSummary;
  readonly wideCallables: readonly WideCallableFinding[];
}

/** Counts describing the graph a run built. */
export interface CallGraphSummary {
  readonly callableCount: number;
  readonly cyclicComponentCount: number;
  readonly edgeCount: number;
  readonly entryPointCount: number;
  readonly fileCount: number;
  readonly maximumDepth: number;
  readonly projectCount: number;
  readonly unresolvedCallCount: number;
}

/** What changed between the call stacks of two measurements. */
export interface CallidescopeComparison {
  readonly created: readonly CallStackChange[];
  readonly deleted: readonly CallStackChange[];
  /** Declared entry points that named no callable on one side. */
  readonly unresolved: readonly UnresolvedComparedAddress[];
  readonly updated: readonly CallStackUpdate[];
}

/** The shape of a `callidescope.config.ts` default export. */
export interface CallidescopeConfiguration {
  /** Replaces the globs left untraced by default: `.nx`, `coverage` and `dist` folders. `node_modules` always stays out. */
  defaultExclude?: string[] | undefined;
  /** Project directories to trace, defaulting to every directory holding a file at `projectTsconfigPath`. Narrowing it speeds a run. */
  directories?: string[] | undefined;
  entryPoints?: CallidescopeEntryPoints | undefined;
  /** Globs to leave untraced, added to `defaultExclude`. */
  exclude?: string[] | undefined;
  /** Globs matching a callable's `Type.member` name; matches are dropped from depth and breadth. Meant for cross-cutting callables like loggers. */
  excludeCallees?: string[] | undefined;
  /** Gitignore-syntax files listing paths to leave untraced. */
  excludeFrom?: string[] | undefined;
  /** Look for projects in folders whose name starts with a dot. Defaults to false. */
  includeHiddenFolders?: boolean | undefined;
  limits?: CallidescopeLimits | undefined;
  /** Where each traced project keeps its own configuration, relative to the project root. Required of a workspace configuration, with no default and no search. */
  projectConfigurationPath?: string | undefined;
  /** Where each traced project keeps its TypeScript configuration, relative to the project root. Required of a workspace configuration, with no default and no search. */
  projectTsconfigPath?: string | undefined;
  /** Folder names whose files count as tests. Defaults to `testing`. */
  testFolders?: string[] | undefined;
  write?: CallidescopeWriteConfiguration | undefined;
}

/** Which callables are treated as the roots of a call stack. */
export interface CallidescopeEntryPoints {
  /** Extra call-stack roots as `<file>#<qualified-name>`, the address form reports print. Optional `:<line>` disambiguates duplicate names; additive to the rules. */
  addresses?: string[] | undefined;
  /** Decorators whose methods a framework invokes; matched by name, then confirmed against the declaring package. */
  decorators?: string[] | undefined;
  /** Treat every callable `exports` reaches as a root. Defaults to true. */
  includeExports?: boolean | undefined;
  /** Promote callables nothing calls to roots. Defaults to true; without it, a missing rule silently drops whole subtrees. */
  includeOrphans?: boolean | undefined;
  /** Trace test files too. Defaults to false. */
  includeTests?: boolean | undefined;
}

/** Per-project call-stack, callable-breadth, and React-tree limits. */
export interface CallidescopeLimits extends CallidescopeReactLimits {
  /** Distinct direct callees a callable may have before it is reported. No default: a project must set it for `--check breadth`. */
  maximumCallableBreadth?: number | undefined;
  /** Frames a call stack may hold before it is reported. */
  maximumCallableDepth?: number | undefined;
}

/** Markdown output destination. */
export interface CallidescopeMarkdownOutputConfiguration {
  description?: string | undefined;
  endMarker?: string | undefined;
  /** Heading the block sits under; `# 🔬 Callidescope` by default. Use `##` when splicing into an already-titled file. */
  heading?: string | undefined;
  path: string;
  /** Stacks shown before the rest fold into a disclosure; set per destination, since a README and a report differ. */
  previewCount?: number | undefined;
  render?: RenderMarkdownOutput | undefined;
  startMarker?: string | undefined;
  writeBlock?: undefined | WriteMarkdownOutput;
}

/** How a run renders what it found. */
export type CallidescopeOutputFormat = "json" | "markdown" | "mermaid";

/** A project's own configuration. */
export interface CallidescopeProjectConfiguration {
  entryPoints: CallidescopeProjectEntryPoints;
  /** Globs matched against paths relative to this project's own root. */
  exclude: string[];
  limits: CallidescopeProjectLimits;
  write: CallidescopeProjectWriteConfiguration;
}

/** Which callables a project treats as call stack roots. */
export interface CallidescopeProjectEntryPoints {
  addresses: string[];
  decorators: string[];
  includeExports: boolean;
  includeOrphans: boolean;
  includeTests: boolean;
}

/** Call-stack limits are required; React metric limits are optional per project. */
export interface CallidescopeProjectLimits extends CallidescopeReactLimits {
  maximumCallableBreadth: number | undefined;
  maximumCallableDepth: number;
}

/** Project section and diagram paths, relative to its root. */
export interface CallidescopeProjectWriteConfiguration {
  markdown: CallidescopeMarkdownOutputConfiguration | undefined;
  mermaid: CallidescopeMarkdownOutputConfiguration | undefined;
}

/** Four independent React-tree thresholds; omission leaves the metric ungated. */
export interface CallidescopeReactLimits {
  maximumComponentBreadth?: number | undefined;
  maximumComponentDepth?: number | undefined;
  maximumDomBreadth?: number | undefined;
  maximumDomDepth?: number | undefined;
}

/** Where a run writes its findings. */
export interface CallidescopeWriteConfiguration {
  json?: CallidescopeJsonOutputConfiguration | undefined;
  markdown?: CallidescopeMarkdownOutputConfiguration | undefined;
  /** A markdown block drawing call stacks as a diagram, published alongside the `markdown` tree rather than replacing it. */
  mermaid?: CallidescopeMarkdownOutputConfiguration | undefined;
}

/** One entry point and the deepest stack below it. */
export interface CallStack {
  readonly depth: number;
  readonly entryPointKind: EntryPointKind;
  readonly frames: readonly StackFrame[];
  /**
   * True when a frame on this path holds an unresolved call, making `depth` a
   * floor rather than a measurement.
   */
  readonly isLowerBound: boolean;
}

/** A stack one side has and the other lacks. */
export interface CallStackChange {
  /** The entry point, as `<file>#<qualified-name>`. */
  readonly address: string;
  readonly depth: ComparedDepth;
  /** The stack's addresses, entry point first. */
  readonly frames?: readonly string[];
  readonly projectName: string;
  /** Set when the other side has the callable: it rooted nothing, or called nothing. */
  readonly remains?: "calls-nothing" | "not-an-entry-point" | undefined;
}

/** A callable whose depth or breadth differs between the two sides. */
export interface CallStackUpdate {
  readonly address: string;
  /** Present when the breadth differs. */
  readonly breadth?: { readonly after: number; readonly before: number };
  /** The cause whose moved stack holds this callable, itself no cause. */
  readonly countedCause?: string;
  /** Present when the depth differs. */
  readonly depth?: {
    readonly after: ComparedDepth;
    readonly before: ComparedDepth;
  };
  /** Other entry points whose depth this callable's change moved. */
  readonly entryPoints: readonly string[];
  /** When deeper: the addresses of a stack running through this callable. */
  readonly frames?: readonly string[];
  /** The project `frames` starts in. */
  readonly framesProjectName?: string;
  /** Set when this callable is an entry point whose own stack it moved. */
  readonly movedOwnStack?: boolean;
  readonly projectName: string;
}

/** A depth, and whether unfollowed calls make it only a floor. */
export interface ComparedDepth {
  readonly isLowerBound: boolean;
  readonly value: number;
}

/** A call stack deeper than the configured limit. */
export interface DeepStackFinding
  extends CallStack, MeasurementResult<"depth"> {
  readonly limit: number;
  readonly metric: "depth";
  readonly value: number;
}

/** Root reason; only `declared` is a person's choice, the rest inferred. */
export type EntryPointKind =
  | "declared"
  | "decorated-method"
  | "exported"
  | "lifecycle"
  | "module-bootstrap"
  | "orphan-root";

/** Splicing helpers handed to a configured `writeBlock` function. */
export interface MarkdownAnchorHelpers {
  endMarker: string;
  startMarker: string;
  /** Splices the anchored block into a file, appending or creating it. In check mode nothing is written; returns whether the block is current. */
  syncAnchoredBlock: (overrides?: {
    content?: string | undefined;
    path?: string | undefined;
  }) => boolean;
  /** The content wrapped in the configured markers, ready to place anywhere. */
  wrapInAnchors: (content?: string) => string;
}

/** One project's contribution to a run, scoped by its entry point. */
export interface ProjectReport {
  /** Every callable with at least one direct callee. */
  readonly callableBreadths: readonly CallableBreadthReport[];
  readonly projectName: string;
  /** Findings rooted in this project's components, omitted when none were found. */
  readonly reactResultCount?: number;
  /** Every stack that makes at least one call, deepest first. */
  readonly stacks: readonly CallStack[];
  readonly summary: CallGraphSummary;
}

/** One step of a render path, as reported. */
export interface ReactFrame {
  readonly kind: ReactNodeKind;
  readonly location: SourceLocation;
  readonly tagName: string;
}

/** The four quantities a React limit can bound. */
export type ReactMetric =
  | "component-breadth"
  | "component-depth"
  | "dom-breadth"
  | "dom-depth";

/** What a rendered node is. */
export type ReactNodeKind =
  | "component"
  | "dom-element"
  | "fragment"
  | "vendored-component";

/** One React limit breach or unresolved DOM path. */
export interface ReactResult extends MeasurementResult<ReactMetric> {
  readonly frames: readonly ReactFrame[];
  /** True when a vendored component sits on the path, so `value` is a floor. */
  readonly isLowerBound: boolean;
  /** An opaque render path, reported independently of threshold breaches. */
  readonly isUnresolved?: boolean;
  readonly limit: number | undefined;
  readonly metric: ReactMetric;
  /** Nx project that owns the root component. */
  readonly projectName: string;
  readonly rootId: CallableId;
  readonly value: number;
}

/** What a `render` function is handed. */
export interface RenderMarkdownArguments {
  /** The configured description, for a renderer that wants to place it itself. */
  description: string | undefined;
  /**
   * The built-in table rendering of these same findings.
   *
   * Call it to add to the default report rather than replace it.
   */
  renderTables: () => string;
  result: CallGraphResult;
}

/** Turns the traced findings into the markdown that will be written. */
export type RenderMarkdownOutput = (args: RenderMarkdownArguments) => string;

/** Where a declaration or a call site sits. */
export interface SourceLocation {
  readonly column: number;
  /** Workspace-relative, POSIX separators, so reports are machine-independent. */
  readonly filePath: string;
  readonly line: number;
}

/** One frame of a reported call stack. */
export interface StackFrame {
  readonly displayName: string;
  /** Absent when the callable carries no documentation comment. */
  readonly documentation: CallableDocumentation | undefined;
  readonly id: CallableId;
  /** True when this frame belongs to a recursive cycle. */
  readonly isCycle: boolean;
  readonly location: SourceLocation;
  /** Absent when the checker could not resolve a signature. */
  readonly signature: CallableSignature | undefined;
}

/** A declared entry point, as its configuration wrote it, and where. */
export interface UnresolvedComparedAddress {
  readonly address: string;
  readonly kind: UnresolvedEntryPointKind;
  /** Absent when the workspace configuration declared it. */
  readonly projectName?: string | undefined;
  readonly side: "after" | "before";
}

/** Why a declared entry point named no single callable. */
export type UnresolvedEntryPointKind = "ambiguous" | "invalid" | "not-found";

/** A callable calling more callables directly than the configured limit. */
export interface WideCallableFinding
  extends CallableBreadthReport, MeasurementResult<"breadth"> {
  readonly isLowerBound: false;
  readonly limit: number;
  readonly metric: "breadth";
  readonly value: number;
}

/** What a `writeBlock` function is handed. */
export interface WriteMarkdownArguments {
  /** True when nothing may be written and staleness is the only question. */
  check: boolean;
  /** The rendered markdown, before any anchoring. */
  content: string;
  helpers: MarkdownAnchorHelpers;
  path: string | undefined;
  result: CallGraphResult;
}

/** Chooses where markdown lands; `false` marks it stale, failing checks. */
export type WriteMarkdownOutput = (args: WriteMarkdownArguments) => boolean;

/** JSON output destination. */
interface CallidescopeJsonOutputConfiguration {
  indentation?: number | undefined;
  path: string;
}

/** Common measurement fields, with the metric retaining its domain name. */
interface MeasurementResult<Metric extends string> {
  readonly isLowerBound: boolean;
  readonly limit: number | undefined;
  readonly metric: Metric;
  readonly value: number;
}

/** One callable reached directly by another, named in its breadth report. */
interface WideCallableCallee {
  readonly displayName: string;
  readonly id: CallableId;
}
