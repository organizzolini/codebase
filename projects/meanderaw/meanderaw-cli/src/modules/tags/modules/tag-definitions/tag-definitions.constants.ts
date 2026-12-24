import { LETTER_ORIENTATION_NAMES } from "../../../characteristics/modules/submatrix-utilities/modules/letter-utilities/letter.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The group over every pattern tag, and the default grouping. */
export const PATTERNS_SLUG = "patterns";

/** The group over every comparison tag. */
export const COMPARISONS_SLUG = "comparisons";

/** The group over every script, its letters and their variants. */
export const LETTERS_SLUG = "letters";

/** The one tag a filter must keep. */
export const ROWS_SLUG = "rows";

/**
 * The keys that sit at the root, under no group. A new key must be listed here unless it is a letter, a comparison or a pattern.
 */
export const ROOT_ATTRIBUTE_KEYS: ReadonlySet<string> = new Set([
  "bettiNumber0Count",
  "bettiNumber1Count",
  "bottomBorderTouchCount",
  "cornerCount",
  "crossCount",
  "density",
  "dotCount",
  "doubleHorizontalEdgeCount",
  "doubleVerticalEdgeCount",
  "eastEdgeCount",
  "eastForkCount",
  "edgeCount",
  "embeddedUCount",
  "endsAreLatticeNeighbors",
  "endsOnBorderRules",
  "forkCount",
  "freeEndCount",
  "horizontalRectangleCount",
  "inflectionCount",
  "inkPointCount",
  "isClosedLoop",
  "isReducible",
  "isSingleArc",
  "longestHorizontalRunLength",
  "longestVerticalRunLength",
  "maxMonotonicTurnLength",
  "northEastCornerCount",
  "northEdgeCount",
  "northForkCount",
  "northWestCornerCount",
  "reversesAtItsTightestTurn",
  "southEastCornerCount",
  "southEdgeCount",
  "southForkCount",
  "southWestCornerCount",
  "tightestTurnCount",
  "tileCrossingComponentDeltaCount",
  "tileCrossingCount",
  "tileCrossingCycleCount",
  "topBorderTouchCount",
  "totalTurnCount",
  "verticalRectangleCount",
  "westEdgeCount",
  "westForkCount",
]);

/**
 * A letter count's key: the letter, its positional form if any, its orientation and its script.
 */
export const LETTER_KEY_PATTERN = new RegExp(
  `^(?<letter>[a-z][A-Za-z]*?)(?:Final|Initial|Isolated|Medial)?(?:${LETTER_ORIENTATION_NAMES.join("|")})(?<script>[A-Z][a-z]+)Count$`,
  "u",
);

/** A value tag's slug: its number's slug, then the value. */
export const VALUE_SLUG_PATTERN = /^(?<number>.+)-(?<value>\d+(?:\.\d+)?)$/u;

/** What a decimal is multiplied by to round it to four places. */
export const DECIMAL_SCALE = 10_000;

/** Thrown for a key the tags give no place, so none goes missing unseen. */
export class UnplacedAttributeError extends Error {
  constructor(key: string) {
    super(`Attribute "${key}" has no place among the tags`);
    this.name = "UnplacedAttributeError";
  }
}
