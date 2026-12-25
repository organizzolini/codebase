import {
  allOf,
  atLeast,
  combined,
  equals,
  negation,
} from "../../attribute-expressions.utilities";

import type { CombinedAttribute } from "../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The named patterns made of strands that neither branch nor cross. */
export const STRAND_PATTERN_ATTRIBUTES: readonly CombinedAttribute[] = [
  combined(
    {
      category: "compound",
      description:
        "Whether the longest run of same-handed turns exceeds the inflection count by at least six and the hairpin count equals the component count.",
      field: "pattern",
      key: "isBoxes",
      name: "Is Boxes",
      valueType: "boolean",
    },
    allOf(
      "longestOneWayTurnExceedsInflectionsByAtLeastSix",
      "tightestTurnsEqualComponents",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the longest run of same-handed turns exceeds the hairpin count by at least four and the tile boundary merges exactly one component.",
      field: "pattern",
      key: "isChain",
      name: "Is Chain",
      valueType: "boolean",
    },
    allOf(
      "longestOneWayTurnExceedsTightestTurnsByAtLeastFour",
      equals("tileCrossingComponentDeltaCount", 1),
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is junction-free, at least three rows deep, reverses at its tightest turn, has free ends that are not lattice neighbors, and both its longest horizontal run and its longest run of same-handed turns equal rows - 1.",
      field: "pattern",
      key: "isClasps",
      name: "Is Clasps",
      valueType: "boolean",
    },
    allOf(
      equals("forkCount", 0),
      equals("crossCount", 0),
      atLeast("rows", 3),
      "reversesAtItsTightestTurn",
      negation("endsAreLatticeNeighbors"),
      "longestHorizontalRunEqualsRowsMinusOne",
      "longestOneWayTurnEqualsRowsMinusOne",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the repeating unit is two junction-free, acyclic, fully inked, dot-free open strands at pitch 2 rows - 2 that cross the tile edge, reverse at their tightest turn, end off the border rules, and run the width - 1 horizontally and rows - 2 vertically.",
      field: "pattern",
      key: "isDoubleChain",
      name: "Is Double Chain",
      valueType: "boolean",
    },
    allOf(
      equals("forkCount", 0),
      equals("crossCount", 0),
      equals("bettiNumber0Count", 2),
      equals("freeEndCount", 4),
      equals("bettiNumber1Count", 0),
      "columnsEqualTwiceRowsMinusTwo",
      atLeast("tileCrossingCount", 1),
      "reversesAtItsTightestTurn",
      negation("endsOnBorderRules"),
      equals("density", 1),
      equals("dotCount", 0),
      "longestHorizontalRunEqualsColumnsMinusOne",
      "longestVerticalRunEqualsRowsMinusTwo",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is inked, junction-free, and dot-free, and its longest run of consecutive same-handed turns is exactly two.",
      field: "pattern",
      key: "isParallel",
      name: "Is Parallel",
      valueType: "boolean",
    },
    allOf(
      equals("forkCount", 0),
      equals("crossCount", 0),
      equals("dotCount", 0),
      atLeast("edgeCount", 1),
      equals("maxMonotonicTurnLength", 2),
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is a single closed loop with at least columns - 1 straight horizontal points.",
      field: "pattern",
      key: "isSnake",
      name: "Is Snake",
      valueType: "boolean",
    },
    allOf("isClosedLoop", "doubleHorizontalEdgesAreAtLeastColumnsMinusOne"),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is junction-free and acyclic, its longest run of same-handed turns is 2 rows - 2 and at least four, and its hairpin count equals its free-end count.",
      field: "pattern",
      key: "isSwirl",
      name: "Is Swirl",
      valueType: "boolean",
    },
    allOf(
      equals("forkCount", 0),
      equals("crossCount", 0),
      equals("bettiNumber1Count", 0),
      atLeast("maxMonotonicTurnLength", 4),
      "longestOneWayTurnEqualsTwiceRowsMinusTwo",
      "tightestTurnsEqualFreeEnds",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is a single open arc whose longest run of consecutive same-handed turns is one.",
      field: "pattern",
      key: "isWaterfalls",
      name: "Is Waterfalls",
      valueType: "boolean",
    },
    allOf("isSingleArc", equals("maxMonotonicTurnLength", 1)),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is dot-free, junction-free, acyclic open strands, at least three rows deep, whose longest run of same-handed turns equals rows, that turn 2 rows times and change hand once per strand, with a longest horizontal run of rows - 1.",
      field: "pattern",
      key: "isWhirl",
      name: "Is Whirl",
      valueType: "boolean",
    },
    allOf(
      atLeast("rows", 3),
      equals("forkCount", 0),
      equals("crossCount", 0),
      equals("dotCount", 0),
      equals("bettiNumber1Count", 0),
      "freeEndsEqualTwiceComponents",
      "longestOneWayTurnEqualsRows",
      "totalTurnsEqualTwiceRowsTimesComponents",
      "inflectionsEqualComponents",
      "longestHorizontalRunEqualsRowsMinusOne",
    ),
  ),
];
