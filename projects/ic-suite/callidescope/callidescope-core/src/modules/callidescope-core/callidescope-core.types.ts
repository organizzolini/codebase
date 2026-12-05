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

/** The declaration shape a callable was found as. */
export type CallableKind =
  | "accessor"
  | "arrow-property"
  | "callback"
  | "constructor"
  | "function"
  | "method"
  | "module"
  | "object-literal-method";

/** One function-like declaration in the workspace. */
export interface CallableNode {
  readonly displayName: string;
  readonly enclosingTypeName: string | undefined;
  readonly id: CallableId;
  readonly isExported: boolean;
  readonly kind: CallableKind;
  readonly location: SourceLocation;
  readonly memberName: string;
  readonly projectName: string;
  readonly statementCount: number;
}

/** One parameter of a callable, as the type checker renders it. */
export interface CallableParameter {
  /** True for a parameter with a `?` or a default value. */
  readonly isOptional: boolean;
  readonly isRest: boolean;
  readonly name: string;
  readonly type: string;
}

/** What a callable takes and gives back. */
export interface CallableSignature {
  readonly parameters: readonly CallableParameter[];
  readonly returnType: string;
  /** The whole signature on one line, as TypeScript writes it. Kept because it renders destructured parameters better than the parts. */
  readonly text: string;
}

/** One caller-to-callee edge, produced by one call site. */
export interface CallEdge {
  readonly calleeId: CallableId;
  readonly callerId: CallableId;
  readonly callSite: SourceLocation;
  /** Above one means a virtual dispatch: the call site had several targets. */
  readonly candidateCount: number;
  readonly resolution: EdgeResolution;
}

/** Everything one callidescope run produced. */
export interface CallGraphResult {
  readonly deepStacks: readonly DeepStackFinding[];
  /** One report per project traced, in the order projects were discovered. */
  readonly projects: readonly ProjectReport[];
  readonly renderFindings: readonly RenderFinding[];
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

/** A call stack deeper than the configured limit. */
export interface DeepStackFinding extends CallStack {
  readonly limit: number;
}

/** How a call site was resolved to its target. */
export type EdgeResolution =
  | "alias"
  | "callback"
  | "direct"
  | "implementation"
  | "super";

/** A callable a framework, a runtime, or nothing at all calls. */
export interface EntryPoint {
  readonly callableId: CallableId;
  readonly kind: EntryPointKind;
}

/** Root reason; only `declared` is a person's choice, the rest inferred. */
export type EntryPointKind =
  | "declared"
  | "decorated-method"
  | "exported-function"
  | "lifecycle"
  | "module-bootstrap"
  | "orphan-root";

/** One project's contribution to a run, scoped by its entry point. */
export interface ProjectReport {
  /** Every callable with at least one direct callee. */
  readonly callableBreadths: readonly CallableBreadthReport[];
  readonly projectName: string;
  /** Findings rooted in this project's components, omitted when none were found. */
  readonly renderFindingCount?: number;
  /** Every stack that makes at least one call, deepest first. */
  readonly stacks: readonly CallStack[];
  readonly summary: CallGraphSummary;
}

/** A render limit breach or unresolved DOM path. */
export interface RenderFinding {
  readonly frames: readonly RenderFrame[];
  /** True when a vendored component sits on the path, so `value` is a floor. */
  readonly isLowerBound: boolean;
  /** An opaque render path, reported independently of threshold breaches. */
  readonly isUnresolved?: boolean;
  readonly limit: number | undefined;
  readonly metric: RenderMetric;
  readonly rootId: CallableId;
  readonly value: number;
}

/** One step of a render path, as reported. */
export interface RenderFrame {
  readonly kind: RenderNodeKind;
  readonly location: SourceLocation;
  readonly tagName: string;
}

/** Shared render limits; an unset limit is absent, so it reads as `undefined`. */
export interface RenderLimits {
  readonly maximumComponentBreadth?: number | undefined;
  readonly maximumComponentDepth?: number | undefined;
  readonly maximumDomBreadth?: number | undefined;
  readonly maximumDomDepth?: number | undefined;
}

/** The four quantities a render limit can bound. */
export type RenderMetric =
  | "component-breadth"
  | "component-depth"
  | "dom-breadth"
  | "dom-depth";

/** One element in a rendered tree. */
export interface RenderNode {
  /** The children represent mutually exclusive render alternatives. */
  readonly alternatives?: boolean;
  readonly children: readonly RenderNode[];
  readonly kind: RenderNodeKind;
  readonly location: SourceLocation;
  readonly tagName: string;
  /** Set for a traced component only. */
  readonly targetId: CallableId | undefined;
}

/** What a rendered node is. */
export type RenderNodeKind =
  | "component"
  | "dom-element"
  | "fragment"
  | "vendored-component";

/** One component's render output, as its JSX roots and where `{children}` renders. */
export interface RenderTemplate {
  readonly childrenSlot: "root" | RenderNode | undefined;
  readonly componentId: CallableId;
  readonly roots: readonly RenderNode[];
}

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

/** No-edge call site; depths through it are lower bounds. */
export interface UnresolvedCall {
  readonly calleeText: string;
  readonly callerId: CallableId;
  readonly callSite: SourceLocation;
  readonly reason: UnresolvedReason;
}

/** Why a call site produced no edge. */
export type UnresolvedReason =
  | "computed-member"
  | "dynamic-value"
  | "generic-parameter"
  | "no-implementation"
  | "no-symbol"
  | "too-many-implementations";

/** One callable reached directly by another, named in its breadth report. */
export interface WideCallableCallee {
  readonly displayName: string;
  readonly id: CallableId;
}

/** A callable calling more callables directly than the configured limit. */
export interface WideCallableFinding extends CallableBreadthReport {
  readonly limit: number;
}
