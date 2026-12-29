import { LETTER_ATTRIBUTE_KEYS } from "../src/modules/attributes/attributes.constants";

import type {
  Attributes,
  BooleanAttributeKey,
  LetterAttributeKey,
  NumericAttributeKey,
  NumericAttributeRecord,
} from "../src/modules/attributes/attributes.types";
import type { CodeObject } from "@codebase/meanderaw-core";
import type { MeanderRecord } from "@codebase/meanderaw-db";

/**
 * Builds attribute records and meander rows for the tests that need a
 * whole one written out, so a case spells out only the fields it is about.
 *
 * Each structural count and boolean list is written out in full rather than derived
 * from the key lists, so the compiler checks it against the record types:
 * adding an attribute key fails here until its default is added. The
 * letter zeros are derived from `LETTER_ATTRIBUTE_KEYS` instead, since
 * sixteen keys per letter would outgrow the file, and checked complete when
 * built.
 */

// 🔧 Configuration

/** Every numeric attribute but a letter at zero. */
const ZERO_STRUCTURAL_ATTRIBUTES: Readonly<
  Record<Exclude<NumericAttributeKey, LetterAttributeKey>, number>
> = {
  bettiNumber0Count: 0,
  bettiNumber1Count: 0,
  bottomBorderTouchCount: 0,
  cornerCount: 0,
  crossCount: 0,
  density: 0,
  dotCount: 0,
  doubleHorizontalEdgeCount: 0,
  doubleVerticalEdgeCount: 0,
  eastEdgeCount: 0,
  eastForkCount: 0,
  edgeCount: 0,
  embeddedUCount: 0,
  forkCount: 0,
  freeEndCount: 0,
  horizontalRectangleCount: 0,
  inflectionCount: 0,
  inkPointCount: 0,
  longestHorizontalRunLength: 0,
  longestVerticalRunLength: 0,
  maxMonotonicTurnLength: 0,
  northEastCornerCount: 0,
  northEdgeCount: 0,
  northForkCount: 0,
  northWestCornerCount: 0,
  runningPieceCount: 0,
  southEastCornerCount: 0,
  southEdgeCount: 0,
  southForkCount: 0,
  southWestCornerCount: 0,
  tightestTurnCount: 0,
  tileCrossingComponentDeltaCount: 0,
  tileCrossingCount: 0,
  tileCrossingCycleCount: 0,
  topBorderTouchCount: 0,
  totalTurnCount: 0,
  unitColumns: 0,
  verticalRectangleCount: 0,
  westEdgeCount: 0,
  westForkCount: 0,
};

/** Every numeric attribute at zero, letters included. */
export const ZERO_NUMERIC_ATTRIBUTES: NumericAttributeRecord = {
  ...ZERO_STRUCTURAL_ATTRIBUTES,
  ...zeroLetterCounts(),
};

/** Every boolean attribute false. */
const FALSE_BOOLEAN_ATTRIBUTES: Readonly<Record<BooleanAttributeKey, boolean>> =
  {
    columnsEqualTwiceRowsMinusTwo: false,
    doubleHorizontalEdgesAreAtLeastColumnsMinusOne: false,
    endsAreLatticeNeighbors: false,
    endsOnBorderRules: false,
    freeEndsEqualForks: false,
    freeEndsEqualTwiceComponents: false,
    independentCyclesEqualRows: false,
    inflectionsEqualComponents: false,
    isAntlers: false,
    isArcade: false,
    isBars: false,
    isBattlements: false,
    isBeads: false,
    isBoxes: false,
    isBrackets: false,
    isBrambles: false,
    isBranches: false,
    isBricks: false,
    isBurrs: false,
    isCages: false,
    isChain: false,
    isClasps: false,
    isClosedLoop: false,
    isCoils: false,
    isComb: false,
    isCross: false,
    isDashes: false,
    isDots: false,
    isDoubleChain: false,
    isElbows: false,
    isFiligree: false,
    isFlags: false,
    isFork: false,
    isGirders: false,
    isHedges: false,
    isHoneycomb: false,
    isHooks: false,
    isKites: false,
    isLadder: false,
    isLanterns: false,
    isLines: false,
    isLinks: false,
    isLoops: false,
    isMesh: false,
    isPanes: false,
    isParallel: false,
    isParquet: false,
    isPickets: false,
    isRailway: false,
    isRivers: false,
    isSBends: false,
    isScrolls: false,
    isSingleArc: false,
    isSnake: false,
    isSprouts: false,
    isStairs: false,
    isStaples: false,
    isStreams: false,
    isSwirl: false,
    isSwitchbacks: false,
    isTees: false,
    isThicket: false,
    isThistles: false,
    isTracks: false,
    isVines: false,
    isWaterfalls: false,
    isWhirl: false,
    isWindows: false,
    longestHorizontalRunEqualsColumnsMinusOne: false,
    longestHorizontalRunEqualsRowsMinusOne: false,
    longestOneWayTurnEqualsRows: false,
    longestOneWayTurnEqualsRowsMinusOne: false,
    longestOneWayTurnEqualsTwiceRowsMinusTwo: false,
    longestOneWayTurnExceedsInflectionsByAtLeastSix: false,
    longestOneWayTurnExceedsTightestTurnsByAtLeastFour: false,
    longestVerticalRunEqualsRowsMinusOne: false,
    longestVerticalRunEqualsRowsMinusTwo: false,
    reversesAtItsTightestTurn: false,
    tightestTurnsEqualComponents: false,
    tightestTurnsEqualFreeEnds: false,
    tileCrossingsEqualRows: false,
    totalTurnCountIsAtMostTwo: false,
    totalTurnsEqualTwiceRowsTimesComponents: false,
  };

// 🌎 Utilities

/** A whole attribute record: every number zero and every boolean false, except the fields `overrides` names. */
export function attributeRecord(
  overrides: Partial<Attributes> = {},
): Attributes {
  return {
    ...ZERO_NUMERIC_ATTRIBUTES,
    ...FALSE_BOOLEAN_ATTRIBUTES,
    ...overrides,
  };
}

/** A whole meander row at a one-column, two-row shape with every attribute zero or false, except the fields `overrides` names. */
export function meanderRecord(
  overrides: Partial<MeanderRecord> & Pick<MeanderRecord, "code">,
): MeanderRecord {
  return {
    attributes: {},
    columns: 1,
    isHardcoded: true,
    lattice: "0",
    repeats: 1,
    rows: 2,
    symmetricalCodes: [],
    ...overrides,
  };
}

/** The Code drawn `times` over side by side: each row repeated, columns multiplied. */
export function tiled(code: CodeObject, times: number): CodeObject {
  const rows = Array.from({ length: code.rows }, (_unused, row) =>
    code.digits
      .slice(row * code.columns, (row + 1) * code.columns)
      .repeat(times),
  );

  return { ...code, columns: code.columns * times, digits: rows.join("") };
}

/** Narrows a partial letter record to a complete one, throwing if a letter key was left out. */
function assertLetterCounts(
  counts: Partial<Record<LetterAttributeKey, number>>,
): asserts counts is Record<LetterAttributeKey, number> {
  const missing = LETTER_ATTRIBUTE_KEYS.find(
    (key) => counts[key] === undefined,
  );
  if (missing !== undefined) {
    throw new Error(`Letter count "${missing}" is missing its zero`);
  }
}

/** Every letter glyph count at zero, built from the letter key list and checked complete. */
function zeroLetterCounts(): Readonly<Record<LetterAttributeKey, number>> {
  const counts: Partial<Record<LetterAttributeKey, number>> = {};
  for (const key of LETTER_ATTRIBUTE_KEYS) {
    counts[key] = 0;
  }

  assertLetterCounts(counts);
  return counts;
}
