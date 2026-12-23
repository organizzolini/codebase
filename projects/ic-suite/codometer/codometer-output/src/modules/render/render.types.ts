// 🏷️ Types

import type { MetricRow, ProjectFailure } from "../comparison/comparison.types";
import type { ChangeTypeName } from "./modules/change-table/change-table.types";
import type { CodometerChangeReport } from "@codometer/interface";

/** Arguments for rendering what a branch changed. */
export interface RenderChangesArguments {
  /** Run the bundle size baseline came from, linked from its heading. */
  baselineUrl: string | undefined;
  /** The longest the section may be; unset for any length. */
  maximumCharacters: number | undefined;
  /** Where each name's file is linked; unset for no links. */
  pullRequestUrl: string | undefined;
  report: CodometerChangeReport;
  /** What each configured type is called, matched to an item by its label. */
  types: readonly ChangeTypeName[];
}

/** Arguments for rendering the whole section. */
export interface RenderSectionArguments {
  /** Run the baseline came from, linked from the comparison line. */
  baselineUrl: string | undefined;
  /** What this run could not measure, so an absent row is never silent. */
  failures: readonly ProjectFailure[];
  rows: readonly MetricRow[];
}
