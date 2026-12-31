// 🏷️ Types

import type { Measured } from "../measurement/measurement.types";
import type { GraphRunContext } from "../run-context/run-context.types";
import type {
  CodependixGraphType,
  GraphRunOutcome,
  ProjectRunResult,
} from "@codependix/interface";
import type {
  CombinedGraphEntry,
  CombinedGraphExports,
} from "@codependix/output";

/** One project's graph as each destination takes it. */
export interface DescribedGraph {
  /** What a JSON destination holds. */
  readonly data: unknown;
  readonly renderMarkdown: () => string;
  /** Heading of a Markdown section written for the first time. */
  readonly subheading: string;
}

/** What exporting every project's own graph of one type reads. */
export interface ExportProjectsArguments<Graph> {
  readonly context: GraphRunContext;
  readonly describe: (graph: Graph) => DescribedGraph;
  readonly graphType: CodependixGraphType;
  readonly projects: readonly Measured<
    { readonly absoluteRoot: string; readonly name: string },
    Graph | Promise<Graph>
  >[];
}

/** What exporting one graph of the whole workspace reads. */
export interface ExportWorkspaceGraphArguments<Graph> {
  readonly context: GraphRunContext;
  readonly graphType: CodependixGraphType;
  readonly measure: () => Graph | Promise<Graph>;
  readonly render: (graph: Graph) => string;
  /** Heading of a Markdown section written for the first time. */
  readonly subheading?: string;
}

/** One graph type's pass outcome; `workspaceEntry` is undefined if not built. */
export interface GraphTypePassOutcome extends GraphRunOutcome {
  workspaceEntry: CombinedGraphEntry | undefined;
}

/** What `GraphRunService.exportGraphs` resolves: delivery outcome and combined-output data. */
export interface MeasureRunResult {
  combinedGraphs: CombinedGraphExports;
  outcome: GraphRunOutcome;
}

/** One whole-workspace graph pass's outcome. */
export interface WorkspaceGraphRunOutcome {
  /**
   * The graph's own data for combined output. Populated whenever the workspace
   * target is not `"none"`, even if no destination was written.
   */
  entry: CombinedGraphEntry | undefined;
  /** The delivery outcome, or `undefined` when nothing was configured to deliver. */
  result: ProjectRunResult | undefined;
}
