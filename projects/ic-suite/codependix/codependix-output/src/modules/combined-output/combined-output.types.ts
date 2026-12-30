// 🏷️ Types

import type { BoundaryReportArguments } from "../boundary-report/boundary-report.types";
import type { FORMAT_NAMES } from "./combined-output.constants";
import type { CodependixGraphType } from "@codependix/interface";

/** One graph type's whole-workspace data, kept even without a workspace destination. */
export interface CombinedGraphEntry {
  json: unknown;
  markdown: string;
}

/** Each active graph type's workspace data; absent types were not active. */
export type CombinedGraphExports = Partial<
  Record<CodependixGraphType, CombinedGraphEntry>
>;

/** What `--format` prints, derived from `FORMAT_NAMES`. */
export type CombinedOutputFormat = (typeof FORMAT_NAMES)[number];

/** Arguments for producing every combined output a run asked for. */
export interface CombinedOutputRunArguments {
  /**
   * The boundary pass's findings, beside the graph types. Absent unless a
   * boundary pass ran and was asked to print.
   */
  boundaries?: BoundaryReportArguments | undefined;
  /** The line under the document's heading. */
  description: string;
  format: CombinedOutputFormat;
  graphs: CombinedGraphExports;
  jsonOutputPath: string | undefined;
  markdownOutputPath: string | undefined;
  workingDirectory: string;
}
