// 🏷️ Types

import type { ResolvedJsonDestination } from "../output-json/output-json.types";
import type { ResolvedMarkdownDestination } from "../output-markdown/output-markdown.types";
import type { ProjectLimitsLookup } from "../project-reports/project-reports.types";
import type { CallGraphResult, ProjectReport } from "@callidescope/interface";

/** Every destination a run may write, with the fields this package reads. Unset means nothing is written. */
export interface ResolvedWriteDestinations {
  readonly json: ResolvedJsonDestination | undefined;
  readonly markdown: ResolvedMarkdownDestination | undefined;
  readonly mermaid: ResolvedMarkdownDestination | undefined;
}

/** Arguments for writing every configured destination. */
export interface SyncDestinationsArguments {
  readonly check: boolean;
  readonly configuration: { readonly write: ResolvedWriteDestinations };
  /** The depth and breadth limits each traced project is judged against. */
  readonly projectLimits: ProjectLimitsLookup;
  readonly result: CallGraphResult;
  /** Root of each scoped project, keyed by name. Only these get a published section, never a measured-only dependency. */
  readonly startingProjectRoots: ReadonlyMap<string, string>;
  /** Destinations each project declared, by name. A project publishing nothing names `markdown: undefined`, never absence. */
  readonly writeByProject: ReadonlyMap<string, ResolvedWriteDestinations>;
}

/** Arguments for writing the destinations one project declared for itself. */
export interface SyncProjectSectionsArguments {
  readonly check: boolean;
  /** The depth and breadth limits each traced project is judged against. */
  readonly projectLimits: ProjectLimitsLookup;
  /** The findings for the one project these destinations belong to. */
  readonly report: ProjectReport;
  readonly result: CallGraphResult;
  /** Workspace-relative root every declared path is read against. */
  readonly root: string;
  readonly write: ResolvedWriteDestinations;
}
