// 🔐 Private Constants

// 🔑 Public Constants

/** What `--check breadth` fails on: too many direct callees. */
export const CHECK_BREADTH = "breadth";

/** What `--check depth` fails on: a stack too deep. */
export const CHECK_DEPTH = "depth";

/** What `--check component-depth` fails on: a rendered component tree too deep. */
export const CHECK_COMPONENT_DEPTH = "component-depth";

/** What `--check component-breadth` fails on: too many rendered components. */
export const CHECK_COMPONENT_BREADTH = "component-breadth";

/** What `--check dom-depth` fails on: a rendered DOM tree too deep. */
export const CHECK_DOM_DEPTH = "dom-depth";

/** What `--check dom-breadth` fails on: too many rendered DOM siblings. */
export const CHECK_DOM_BREADTH = "dom-breadth";

/** What `--check reports` fails on: a stale report. */
export const CHECK_REPORTS = "reports";

/** Everything `--check` accepts, in error order; one list cannot drift. */
export const CHECK_NAMES = [
  CHECK_BREADTH,
  CHECK_DEPTH,
  CHECK_COMPONENT_DEPTH,
  CHECK_COMPONENT_BREADTH,
  CHECK_DOM_DEPTH,
  CHECK_DOM_BREADTH,
  CHECK_REPORTS,
];

/** How a `--check` value is written: one comma-separated set, no spaces needed. */
export const CHECK_SEPARATOR = ",";

/** Report-destination flags, so the mode refusal can name each. */
export const DESTINATION_FLAG_NAMES = ["json", "markdown", "mermaid"] as const;
