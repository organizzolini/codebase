import {
  allOf,
  anyOf,
  atLeast,
  difference,
  equals,
  negation,
  pattern,
  product,
  sum,
} from "../../../../attribute-expressions.utilities";

import {
  CLOSED_STRANDS,
  MIXED_STRANDS,
  OPEN_STRANDS,
  STRANDS,
  UPRIGHTS,
} from "./pattern-bases.constants";

import type { CombinedAttribute } from "../../../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The patterns of strokes that neither branch nor cross, short of a spiral. */
export const STRAND_PATTERN_ATTRIBUTES: readonly CombinedAttribute[] = [
  pattern(
    {
      description:
        "Whether every stroke is an upright bar the full height of the band.",
      key: "isBars",
      name: "Is Bars",
    },
    allOf(
      STRANDS,
      equals("eastEdgeCount", 0),
      equals("northEdgeCount", product("unitColumns", difference("rows", 1))),
    ),
  ),
  pattern(
    {
      description:
        "Whether the band is one unbroken line that steps up and down in a square wave.",
      key: "isBattlements",
      name: "Is Battlements",
    },
    allOf(
      CLOSED_STRANDS,
      equals("bettiNumber0Count", 1),
      equals("runningPieceCount", 1),
      equals("maxMonotonicTurnLength", 2),
      equals("totalTurnCount", product(2, "inflectionCount")),
      equals("tightestTurnCount", "inflectionCount"),
    ),
  ),
  pattern(
    {
      description:
        "Whether closed rings sit among separate strokes, with no line running the length of the band.",
      key: "isBeads",
      name: "Is Beads",
    },
    allOf(MIXED_STRANDS, equals("runningPieceCount", 0)),
  ),
  pattern(
    {
      description:
        "Whether U-shaped strokes mix with straight or L-shaped ones, and no stroke turns back the other way.",
      key: "isBrackets",
      name: "Is Brackets",
    },
    allOf(
      OPEN_STRANDS,
      equals("maxMonotonicTurnLength", 2),
      equals("inflectionCount", 0),
      atLeast(difference(product(2, "bettiNumber0Count"), "totalTurnCount"), 1),
      negation("isParallel"),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke is horizontal and at least one row is broken into dashes.",
      key: "isDashes",
      name: "Is Dashes",
    },
    allOf(
      STRANDS,
      equals("northEdgeCount", 0),
      atLeast(difference("rows", "bettiNumber1Count"), 1),
    ),
  ),
  pattern(
    {
      description: "Whether no point of the repeating unit carries ink.",
      key: "isDots",
      name: "Is Dots",
    },
    equals("inkPointCount", 0),
  ),
  pattern(
    {
      description: "Whether every stroke is an L, turning exactly once.",
      key: "isElbows",
      name: "Is Elbows",
    },
    allOf(
      OPEN_STRANDS,
      equals("maxMonotonicTurnLength", 1),
      equals("totalTurnCount", "bettiNumber0Count"),
      equals("inflectionCount", 0),
    ),
  ),
  pattern(
    {
      description: "Whether every row is one unbroken horizontal line.",
      key: "isLines",
      name: "Is Lines",
    },
    allOf(equals("northEdgeCount", 0), "independentCyclesEqualRows"),
  ),
  pattern(
    {
      description: "Whether the band is a row of separate closed rectangles.",
      key: "isLinks",
      name: "Is Links",
    },
    allOf(
      CLOSED_STRANDS,
      equals("runningPieceCount", 0),
      equals("totalTurnCount", product(4, "bettiNumber0Count")),
      equals("inflectionCount", 0),
    ),
  ),
  pattern(
    {
      description:
        "Whether every piece is a separate closed ring that bends more than a rectangle does.",
      key: "isLoops",
      name: "Is Loops",
    },
    allOf(
      CLOSED_STRANDS,
      equals("runningPieceCount", 0),
      atLeast(difference("totalTurnCount", product(4, "bettiNumber0Count")), 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether U-shaped strokes nest one inside the next or around upright bars, filling the band with parallel uprights.",
      key: "isParallel",
      name: "Is Parallel",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("rows", 3),
      equals("maxMonotonicTurnLength", 2),
      equals("inflectionCount", 0),
      anyOf(
        // Every column an upright: nests open one way, or each way in turn.
        allOf(
          equals(UPRIGHTS, "unitColumns"),
          atLeast(
            difference("totalTurnCount", product(2, "tightestTurnCount")),
            1,
          ),
          anyOf(
            equals("topBorderTouchCount", "unitColumns"),
            equals("bottomBorderTouchCount", "unitColumns"),
            allOf(
              equals("topBorderTouchCount", sum("bettiNumber0Count", 1)),
              equals("bottomBorderTouchCount", sum("bettiNumber0Count", 1)),
            ),
          ),
        ),
        // The same, with a dash two columns wide at the heart of each nest.
        allOf(
          equals("tightestTurnCount", 0),
          equals(UPRIGHTS, difference("unitColumns", 1)),
          anyOf(
            equals("topBorderTouchCount", difference("unitColumns", 1)),
            equals("bottomBorderTouchCount", difference("unitColumns", 1)),
          ),
        ),
        allOf(
          equals("tightestTurnCount", 0),
          equals(UPRIGHTS, difference("unitColumns", 2)),
          equals("topBorderTouchCount", "bettiNumber0Count"),
          equals("bottomBorderTouchCount", "bettiNumber0Count"),
        ),
      ),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke is straight, some upright and some horizontal.",
      key: "isParquet",
      name: "Is Parquet",
    },
    allOf(
      STRANDS,
      equals("totalTurnCount", 0),
      atLeast("eastEdgeCount", 1),
      atLeast("northEdgeCount", 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke is upright and at least one falls short of the full height of the band.",
      key: "isPickets",
      name: "Is Pickets",
    },
    allOf(
      STRANDS,
      equals("eastEdgeCount", 0),
      atLeast(
        difference(
          product("unitColumns", difference("rows", 1)),
          "northEdgeCount",
        ),
        1,
      ),
    ),
  ),
  pattern(
    {
      description:
        "Whether every piece is an unbroken line running the length of the band and at least one of them bends, short of a lone battlement or snake.",
      key: "isRivers",
      name: "Is Rivers",
    },
    allOf(
      CLOSED_STRANDS,
      equals("runningPieceCount", "bettiNumber0Count"),
      atLeast("totalTurnCount", 1),
      negation("isBattlements"),
      negation("isSnake"),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke is an S: a U one way, then a U the other.",
      key: "isSBends",
      name: "Is S Bends",
    },
    allOf(
      OPEN_STRANDS,
      equals("maxMonotonicTurnLength", 2),
      equals("totalTurnCount", product(4, "bettiNumber0Count")),
      equals("inflectionCount", "bettiNumber0Count"),
    ),
  ),
  pattern(
    {
      description:
        "Whether two or more strokes all turn, stepping one way and then the other without ever doubling back.",
      key: "isStairs",
      name: "Is Stairs",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("bettiNumber0Count", 2),
      equals("maxMonotonicTurnLength", 1),
      equals(
        difference("totalTurnCount", "inflectionCount"),
        "bettiNumber0Count",
      ),
      atLeast("inflectionCount", 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke is a U, turning twice the same way, neither nested nor clasped.",
      key: "isStaples",
      name: "Is Staples",
    },
    allOf(
      OPEN_STRANDS,
      equals("maxMonotonicTurnLength", 2),
      equals("totalTurnCount", product(2, "bettiNumber0Count")),
      equals("inflectionCount", 0),
      negation("isClasps"),
      negation("isParallel"),
    ),
  ),
  pattern(
    {
      description:
        "Whether a bending line runs the length of the band beside separate strokes, with no straight line across it.",
      key: "isStreams",
      name: "Is Streams",
    },
    allOf(MIXED_STRANDS, atLeast("runningPieceCount", 1)),
  ),
  pattern(
    {
      description:
        "Whether strokes double back in U-turns and also turn the other way, short of every one being an S.",
      key: "isSwitchbacks",
      name: "Is Switchbacks",
    },
    allOf(
      OPEN_STRANDS,
      equals("maxMonotonicTurnLength", 2),
      atLeast("inflectionCount", 1),
      negation("isSBends"),
    ),
  ),
  pattern(
    {
      description:
        "Whether an unbroken straight line crosses the band beside separate strokes that turn.",
      key: "isTracks",
      name: "Is Tracks",
    },
    allOf(
      STRANDS,
      atLeast("bettiNumber1Count", 1),
      atLeast("freeEndCount", 1),
      atLeast("northEdgeCount", 1),
      atLeast("totalTurnCount", 1),
      equals("longestHorizontalRunLength", "unitColumns"),
    ),
  ),
  pattern(
    {
      description:
        "Whether the band repeats a single stroke that steps down like a staircase, each turn undoing the last.",
      key: "isWaterfalls",
      name: "Is Waterfalls",
    },
    allOf("isSingleArc", equals("maxMonotonicTurnLength", 1)),
  ),
];
