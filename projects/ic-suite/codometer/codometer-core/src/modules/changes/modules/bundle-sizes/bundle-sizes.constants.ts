import { BEFORE_BRANCH_PREFIX } from "../../changes.constants";

import {
  UNKNOWN_PLACES_REASON,
  UNREADABLE_CONFIGURATION_REASON,
} from "./modules/report-locations/report-locations.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Why sizes are missing when nothing names the baseline's report now. */
export const REPORT_NOT_NAMED_REASON =
  "holds the project's bundle sizes in the baseline, but no configuration of the project names a JSON report now, so they are not shown.";

/** Why sizes are not compared when their baseline cannot be found, by the problem before the branch. */
export const UNKNOWN_BASELINE_REASONS: ReadonlyMap<string, string> = new Map(
  [
    [UNKNOWN_PLACES_REASON, UNKNOWN_PLACES_REASON],
    [UNREADABLE_CONFIGURATION_REASON, "could not be loaded"],
  ].map(([problem = "", words = ""]) => [
    problem,
    `${BEFORE_BRANCH_PREFIX}${words}, so the baseline's bundle sizes were not found and are not compared.`,
  ]),
);

/** Why sizes only the baseline has are missing. */
export const explainMissingReport = (saved: string | undefined): string =>
  `is missing though the baseline has it${saved === undefined ? "" : ` in ${saved}`}, so the project's bundle sizes are not shown. Build and measure the project first.`;
