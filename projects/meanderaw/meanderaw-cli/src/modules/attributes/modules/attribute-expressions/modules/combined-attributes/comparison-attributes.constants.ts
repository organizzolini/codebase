import {
  atLeast,
  atMost,
  combined,
  difference,
  equals,
  product,
} from "../../attribute-expressions.utilities";

import type { CombinedAttribute } from "../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Comparisons of attributes with each other or with the size. */
export const COMPARISON_ATTRIBUTES: readonly CombinedAttribute[] = [
  combined(
    {
      category: "comparison",
      description:
        "Whether the longest run of same-handed turns equals 2 rows - 2.",
      key: "longestOneWayTurnEqualsTwiceRowsMinusTwo",
      name: "Longest One-Way Turn Equals Twice Rows Minus Two",
      valueType: "boolean",
    },
    equals("maxMonotonicTurnLength", difference(product(2, "rows"), 2)),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether the longest run of same-handed turns equals rows.",
      key: "longestOneWayTurnEqualsRows",
      name: "Longest One-Way Turn Equals Rows",
      valueType: "boolean",
    },
    equals("maxMonotonicTurnLength", "rows"),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the longest run of same-handed turns equals rows - 1.",
      key: "longestOneWayTurnEqualsRowsMinusOne",
      name: "Longest One-Way Turn Equals Rows Minus One",
      valueType: "boolean",
    },
    equals("maxMonotonicTurnLength", difference("rows", 1)),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether there are as many tightest turns as free ends.",
      key: "tightestTurnsEqualFreeEnds",
      name: "Tightest Turns Equal Free Ends",
      valueType: "boolean",
    },
    equals("tightestTurnCount", "freeEndCount"),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether there are as many tightest turns as connected components.",
      key: "tightestTurnsEqualComponents",
      name: "Tightest Turns Equal Components",
      valueType: "boolean",
    },
    equals("tightestTurnCount", "bettiNumber0Count"),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether there are twice as many free ends as connected components.",
      key: "freeEndsEqualTwiceComponents",
      name: "Free Ends Equal Twice Components",
      valueType: "boolean",
    },
    equals("freeEndCount", product(2, "bettiNumber0Count")),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether there are as many free ends as forks.",
      key: "freeEndsEqualForks",
      name: "Free Ends Equal Forks",
      valueType: "boolean",
    },
    equals("freeEndCount", "forkCount"),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the total turns equal 2 rows times the connected components.",
      key: "totalTurnsEqualTwiceRowsTimesComponents",
      name: "Total Turns Equal Twice Rows Times Components",
      valueType: "boolean",
    },
    equals("totalTurnCount", product(2, "rows", "bettiNumber0Count")),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether there are as many inflections as connected components.",
      key: "inflectionsEqualComponents",
      name: "Inflections Equal Components",
      valueType: "boolean",
    },
    equals("inflectionCount", "bettiNumber0Count"),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether the longest horizontal run spans rows - 1 edges.",
      key: "longestHorizontalRunEqualsRowsMinusOne",
      name: "Longest Horizontal Run Equals Rows Minus One",
      valueType: "boolean",
    },
    equals("longestHorizontalRunLength", difference("rows", 1)),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the longest horizontal run spans columns - 1 edges.",
      key: "longestHorizontalRunEqualsColumnsMinusOne",
      name: "Longest Horizontal Run Equals Columns Minus One",
      valueType: "boolean",
    },
    equals("longestHorizontalRunLength", difference("columns", 1)),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether the longest vertical run spans rows - 1 edges.",
      key: "longestVerticalRunEqualsRowsMinusOne",
      name: "Longest Vertical Run Equals Rows Minus One",
      valueType: "boolean",
    },
    equals("longestVerticalRunLength", difference("rows", 1)),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether the longest vertical run spans rows - 2 edges.",
      key: "longestVerticalRunEqualsRowsMinusTwo",
      name: "Longest Vertical Run Equals Rows Minus Two",
      valueType: "boolean",
    },
    equals("longestVerticalRunLength", difference("rows", 2)),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether the repeating unit is 2 rows - 2 columns wide.",
      key: "columnsEqualTwiceRowsMinusTwo",
      name: "Columns Equal Twice Rows Minus Two",
      valueType: "boolean",
    },
    equals("columns", difference(product(2, "rows"), 2)),
  ),
  combined(
    {
      category: "comparison",
      description: "Whether there are as many independent cycles as rows.",
      key: "independentCyclesEqualRows",
      name: "Independent Cycles Equal Rows",
      valueType: "boolean",
    },
    equals("bettiNumber1Count", "rows"),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the ink crosses the tile edge as many times as there are rows.",
      key: "tileCrossingsEqualRows",
      name: "Tile Crossings Equal Rows",
      valueType: "boolean",
    },
    equals("tileCrossingCount", "rows"),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the longest run of same-handed turns exceeds the tightest turns by at least four.",
      key: "longestOneWayTurnExceedsTightestTurnsByAtLeastFour",
      name: "Longest One-Way Turn Exceeds Tightest Turns By At Least Four",
      valueType: "boolean",
    },
    atLeast(difference("maxMonotonicTurnLength", "tightestTurnCount"), 4),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the longest run of same-handed turns exceeds the inflections by at least six.",
      key: "longestOneWayTurnExceedsInflectionsByAtLeastSix",
      name: "Longest One-Way Turn Exceeds Inflections By At Least Six",
      valueType: "boolean",
    },
    atLeast(difference("maxMonotonicTurnLength", "inflectionCount"), 6),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether at least columns - 1 points run straight east and west.",
      key: "doubleHorizontalEdgesAreAtLeastColumnsMinusOne",
      name: "Double Horizontal Edges Are At Least Columns Minus One",
      valueType: "boolean",
    },
    atLeast("doubleHorizontalEdgeCount", difference("columns", 1)),
  ),
  combined(
    {
      category: "comparison",
      description:
        "Whether the ink makes at most two turns, over every strand.",
      key: "totalTurnCountIsAtMostTwo",
      name: "Total Turn Count Is At Most Two",
      valueType: "boolean",
    },
    atMost("totalTurnCount", 2),
  ),
];
