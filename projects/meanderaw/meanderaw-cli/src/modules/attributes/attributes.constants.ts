import { LETTER_ORIENTATION_NAMES } from "./modules/submatrix-utilities/modules/letter-utilities/letter.constants";
import { LETTERS } from "./modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Each letter's sixteen count keys, in `LETTER_ORIENTATION_NAMES` order. */
export const LETTER_ATTRIBUTE_KEYS = LETTERS.flatMap((letter) =>
  LETTER_ORIENTATION_NAMES.map((name) => letter.key(name)),
);

/** Every numeric key, letters included, pinned to the evaluators by a test. */
export const NUMERIC_ATTRIBUTE_KEYS = (
  [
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
    "forkCount",
    "freeEndCount",
    "horizontalRectangleCount",
    "inflectionCount",
    "inkPointCount",
    "longestHorizontalRunLength",
    "longestVerticalRunLength",
    "maxMonotonicTurnLength",
    "northEastCornerCount",
    "northEdgeCount",
    "northForkCount",
    "northWestCornerCount",
    "runningPieceCount",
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
    "unitColumns",
    ...LETTER_ATTRIBUTE_KEYS,
  ] as const
).toSorted();

/** Every boolean attribute key, alphabetical, one per boolean evaluator. */
export const BOOLEAN_ATTRIBUTE_KEYS = [
  "columnsEqualTwiceRowsMinusTwo",
  "doubleHorizontalEdgesAreAtLeastColumnsMinusOne",
  "endsAreLatticeNeighbors",
  "endsOnBorderRules",
  "freeEndsEqualForks",
  "freeEndsEqualTwiceComponents",
  "independentCyclesEqualRows",
  "inflectionsEqualComponents",
  "isAntlers",
  "isArcade",
  "isBars",
  "isBattlements",
  "isBeads",
  "isBoxes",
  "isBrackets",
  "isBrambles",
  "isBranches",
  "isBricks",
  "isBurrs",
  "isCages",
  "isChain",
  "isClasps",
  "isClosedLoop",
  "isCoils",
  "isComb",
  "isCross",
  "isDashes",
  "isDots",
  "isDoubleChain",
  "isElbows",
  "isFiligree",
  "isFlags",
  "isFork",
  "isGirders",
  "isHedges",
  "isHoneycomb",
  "isHooks",
  "isKites",
  "isLadder",
  "isLanterns",
  "isLines",
  "isLinks",
  "isLoops",
  "isMesh",
  "isPanes",
  "isParallel",
  "isParquet",
  "isPickets",
  "isRailway",
  "isRivers",
  "isSBends",
  "isScrolls",
  "isSingleArc",
  "isSnake",
  "isSprouts",
  "isStairs",
  "isStaples",
  "isStreams",
  "isSwirl",
  "isSwitchbacks",
  "isTees",
  "isThicket",
  "isThistles",
  "isTracks",
  "isVines",
  "isWaterfalls",
  "isWhirl",
  "isWindows",
  "longestHorizontalRunEqualsColumnsMinusOne",
  "longestHorizontalRunEqualsRowsMinusOne",
  "longestOneWayTurnEqualsRows",
  "longestOneWayTurnEqualsRowsMinusOne",
  "longestOneWayTurnEqualsTwiceRowsMinusTwo",
  "longestOneWayTurnExceedsInflectionsByAtLeastSix",
  "longestOneWayTurnExceedsTightestTurnsByAtLeastFour",
  "longestVerticalRunEqualsRowsMinusOne",
  "longestVerticalRunEqualsRowsMinusTwo",
  "reversesAtItsTightestTurn",
  "tightestTurnsEqualComponents",
  "tightestTurnsEqualFreeEnds",
  "tileCrossingsEqualRows",
  "totalTurnCountIsAtMostTwo",
  "totalTurnsEqualTwiceRowsTimesComponents",
] as const;

/** Every attribute key: numeric first, then boolean, each run alphabetical. */
export const ATTRIBUTE_KEYS = [
  ...NUMERIC_ATTRIBUTE_KEYS,
  ...BOOLEAN_ATTRIBUTE_KEYS,
] as const;

/** Boolean keys a row may set `true` under, and `isReducible`. */
export const STORED_BOOLEAN_KEYS = [
  ...BOOLEAN_ATTRIBUTE_KEYS,
  "isReducible",
] as const;

/** Not a key of a meander's drawing: a property of how it is filed. */
export const IS_REDUCIBLE_METADATA = {
  description:
    "Whether the Code as filed is wider than its repeating unit: a property of the filing rather than of the unit's drawing.",
  field: "trait",
  key: "isReducible",
  name: "Is Reducible",
  valueType: "boolean",
} as const;

/** {@link BOOLEAN_ATTRIBUTE_KEYS} as plain strings, for lookups without narrowing. */
export const BOOLEAN_ATTRIBUTE_KEY_SET: ReadonlySet<string> = new Set(
  BOOLEAN_ATTRIBUTE_KEYS,
);

/** {@link ATTRIBUTE_KEYS} as a set of plain strings, for the same reason. */
export const ATTRIBUTE_KEY_SET: ReadonlySet<string> = new Set(ATTRIBUTE_KEYS);

/**
 * Thrown when the evaluators registered with `AttributesModule`
 * disagree with the key lists above — a key with no evaluator, an evaluator
 * whose key is unknown or claimed twice, or a value of the wrong type — so
 * a record is never filled with a field missing or mistyped.
 */
export class AttributeRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AttributeRegistryError";
  }
}
