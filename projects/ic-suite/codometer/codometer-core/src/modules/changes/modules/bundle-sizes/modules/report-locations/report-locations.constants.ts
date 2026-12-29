// 🔐 Private Constants

// 🔑 Public Constants

/** Why sizes are missing when no report holds them. */
export const MISSING_JSON_OUTPUT_REASON =
  'weighs built output but writes no JSON report, so the project\'s bundle sizes are not shown. Add `{ type: "json", path }` to its `outputs`.';

/** Why nothing tells where reports were: no top configuration says so. */
export const UNKNOWN_PLACES_REASON =
  "did not say where the projects' reports were";

/** Why sizes are missing; the error itself names a local folder. */
export const UNREADABLE_CONFIGURATION_REASON =
  "could not be loaded, so the project's bundle sizes are not shown. `codometer measure` there says why.";
