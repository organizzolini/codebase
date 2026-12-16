// 🏷️ Types

import type { ResolvedJsonDestination } from "./modules/json/json.types";
import type {
  MeasurementScope,
  ResolvedMarkdownDestination,
} from "./modules/markdown/markdown.types";
import type {
  CodeStatisticsResult,
  CodometerCompression,
  CodometerFormat,
  CodometerReport,
} from "@codometer/interface";

/** Arguments accepted when producing every one of a run's outputs. */
export interface DeliverArguments {
  /** Where the printed badge block's own configured counters come from,
   * resolved independently of `destinations.markdown`. */
  consoleMarkdown: ResolvedMarkdownDestination | undefined;
  destinations: RunDestinations;
  /** What goes to standard output, or nothing when the run prints nothing. */
  format: CodometerFormat | undefined;
  measurement: DeliveredMeasurement;
  mode: DeliveryMode;
  report: CodometerReport;
  scope: MeasurementScope;
}

/** What a run measured that its outputs show. */
export interface DeliveredMeasurement {
  inputs: readonly MeasuredInput[];
  statistics: CodeStatisticsResult;
}

/** What a run writes or compares. */
export interface DeliveryMode {
  checksReports: boolean;
  writesJson: boolean;
  writesMarkdown: boolean;
}

/** One input a run measured; its size is absent when none was asked for. */
export interface MeasuredInput {
  name: string;
  size:
    | undefined
    | {
        bytes: number;
        compression: CodometerCompression;
        files: number;
      };
}

/** Files a run writes: `json` report, `markdown` badges; never stdout. */
export interface RunDestinations {
  json: ResolvedJsonDestination | undefined;
  markdown: ResolvedMarkdownDestination | undefined;
}
