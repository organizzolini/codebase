// 🔐 Private Constants

// 🔑 Public Constants

import type {
  CodometerAnalysis,
  CodometerCompression,
  CodometerDocumentationUnit,
  CodometerFormat,
} from "./configuration.types";

/** What `--check limits` fails on: a breached failing limit on the source tree, the `codebase` input. */
export const CHECK_LIMITS = "limits";

/** What `--check reports` fails on: a stale written report. */
export const CHECK_REPORTS = "reports";

/** How a `--check` value is written: one comma-separated set, no spaces needed. */
export const CHECK_SEPARATOR = ",";

/** What `--check weigh` fails on: a breached failing limit on a declared input, such as a build's size. */
export const CHECK_WEIGH = "weigh";

/** Everything `--check` accepts, in error-message order. */
export const CHECK_NAMES = [CHECK_LIMITS, CHECK_WEIGH, CHECK_REPORTS];

/** Spaces used to indent the JSON report when a configuration names none. */
export const DEFAULT_JSON_INDENTATION = 2;

/** Closing marker of the generated badge block. */
export const DEFAULT_MARKDOWN_END_MARKER = "<!-- codometer:end -->";

/** Opening marker of the generated badge block. */
export const DEFAULT_MARKDOWN_START_MARKER = "<!-- codometer:start -->";

/** Analyses an input may ask to have run over it. */
export const CODOMETER_ANALYSES = [
  "language",
  "size",
] as const satisfies readonly CodometerAnalysis[];

/** Compressions an input may ask its size to be measured under. */
export const CODOMETER_COMPRESSIONS = [
  "brotli",
  "gzip",
  "none",
] as const satisfies readonly CodometerCompression[];

/** Units a documentation limit may measure a comment's length in. */
export const CODOMETER_DOCUMENTATION_UNITS = [
  "characters",
  "lines",
  "words",
] as const satisfies readonly CodometerDocumentationUnit[];

/** Report shapes a run may produce. */
export const CODOMETER_FORMATS = [
  "json",
  "markdown",
] as const satisfies readonly CodometerFormat[];

/** What `--format json` prints: the report, as a document something can parse. */
export const FORMAT_JSON = "json";

/** What `--format markdown` prints: the rendered badge document. */
export const FORMAT_MARKDOWN = "markdown";

/** Everything `--format` accepts, in error-message order. */
export const FORMAT_NAMES = [FORMAT_JSON, FORMAT_MARKDOWN] as const;
