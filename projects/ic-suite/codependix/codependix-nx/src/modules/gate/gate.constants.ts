// 🔐 Private Constants

// 🔑 Public Constants

/** The check a gate runs: broken boundary rules. */
export const BOUNDARIES_CHECK = "boundaries";

/** What a check says when no level it covers has a rule. */
export const NO_RULE_JUDGED =
  "Judged no codependix boundary: the configuration declares no rule.";

/** Cached targets judge only themselves, or Nx replays stale passes. */
export const UNCACHEABLE_SELECTION_MESSAGE =
  "The codependix gate target judges projects its cache inputs do not cover, so it must set `cache: false`.";
