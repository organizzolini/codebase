// 🏷️ Types

/** Where a report goes, already checked. */
export interface ComparisonDestination {
  /** The longest the report may be; any length when undefined. */
  readonly maximumCharacters: number | undefined;
  /** The file written; standard output when undefined. */
  readonly output: string | undefined;
}

/** What delivering one rendered comparison reads. */
export interface DeliverReportArguments {
  readonly destination: ComparisonDestination;
  /** The renderer's markdown: empty when nothing changed, undefined when nothing fits. */
  readonly markdown: string | undefined;
  /** Printed for an empty report, when no file was asked for. */
  readonly nothingChanged: string;
}

/** A report's destination as a host was given it. */
export interface ReadDestinationArguments {
  readonly maximumCharacters?: number | string | undefined;
  readonly output?: string | undefined;
}
