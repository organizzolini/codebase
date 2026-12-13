// 🏷️ Types

import type {
  MeasureCommandOptions,
  ResolvedCodometerConfiguration,
  ResolvedCodometerCustomStatistic,
  WriteMarkdownOutput,
} from "@codometer/configuration";

/** Arguments accepted when listing the files a run writes. */
export interface ListOutputPathsArguments {
  destinations: RunDestinations;
  workingDirectory: string;
}

/** Measured scope: one project, or the repository holding it. */
export type MeasurementScope = "project" | "repository";

/** Arguments accepted when resolving where each output goes. */
export interface ResolveDestinationsArguments {
  configuration: ResolvedCodometerConfiguration;
  options: MeasureCommandOptions;
  workingDirectory: string;
}

/** Every file one run writes, and the destinations found along the way. */
export interface ResolveDestinationsResult {
  destinations: RunDestinations;
  errors: string[];
}

/** A JSON output destination, resolved for this run. */
export interface ResolvedJsonDestination {
  custom: ResolvedCodometerCustomStatistic[];
  indentation: number;
  path: string;
}

/** A markdown output destination, resolved for this run. */
export interface ResolvedMarkdownDestination {
  custom: ResolvedCodometerCustomStatistic[];
  description: string | undefined;
  endMarker: string;
  path: string | undefined;
  startMarker: string;
  // Carried so a destination is a `ResolvedCodometerMarkdownOutput` in its own
  // right, which is what `@codometer/output` renders. A resolved destination is
  // always the markdown one — the field says which entry shape it came from,
  // not which of several it might be.
  type: "markdown";
  write: undefined | WriteMarkdownOutput;
}

/** Files a run writes: `json` report, `markdown` badges; never stdout. */
export interface RunDestinations {
  json: ResolvedJsonDestination | undefined;
  markdown: ResolvedMarkdownDestination | undefined;
}
