// 🏷️ Types

import type {
  NxProject,
  NxProjectGraph,
} from "../../../neighborhood/neighborhood.types";
import type { BuiltGraphs } from "../measurement/measurement.types";
import type { ResolvedCodependixConfiguration } from "@codependix/input";
import type {
  CodependixGraphType,
  CodependixProjectConfiguration,
  CodependixRunMode,
} from "@codependix/interface";

/** Everything every graph-type pass reads, resolved once per run. */
export interface GraphRunContext {
  /**
   * Projects every boundary graph is built over: the selection and its
   * dependencies. Wider than what is judged, so inherited findings become notes.
   */
  buildProjects: NxProject[];
  /** The project graphs this run has built so far, shared by every pass. */
  builtGraphs: BuiltGraphs;
  configuration: ResolvedCodependixConfiguration;
  /**
   * The graph types this run builds, checks, and writes, as narrowed by the
   * `--no-*` flags. Disabled passes are skipped before any graph is built.
   */
  enabledGraphTypes: ReadonlySet<CodependixGraphType>;
  graph: NxProjectGraph;
  mode: CodependixRunMode;
  /**
   * Each project's own `codependix.config.ts`, keyed by name; `undefined` if
   * it has none. Loaded once per run so every pass sees one snapshot.
   */
  projectConfigurations: Map<
    string,
    CodependixProjectConfiguration | undefined
  >;
  /** Every project the graph knows, the workspace root's included. */
  projects: NxProject[];
  /**
   * Narrowed projects: judged by the boundary gate and drawn in the Workspace
   * Graph. Equals `projects` when neither flag is given.
   */
  selectedProjects: NxProject[];
  workingDirectory: string;
}

/** What matching a selection reads. */
export type SelectionContext = Pick<
  GraphRunContext,
  "configuration" | "projects" | "workingDirectory"
>;

/** The projects one selection entry names. */
export interface SelectionProbeMatch {
  readonly entry: string;
  readonly kind: "projects" | "tags";
  readonly projects: readonly NxProject[];
}
