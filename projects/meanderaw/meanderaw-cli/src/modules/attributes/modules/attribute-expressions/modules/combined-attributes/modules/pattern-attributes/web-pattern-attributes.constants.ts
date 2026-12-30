import {
  allOf,
  atLeast,
  difference,
  equals,
  negation,
  pattern,
  product,
  sum,
} from "../../../../attribute-expressions.utilities";

import { FORKED_PIECE, RAILS, WEB } from "./pattern-bases.constants";

import type { CombinedAttribute } from "../../../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The patterns of strokes that branch or cross and close loops. */
export const WEB_PATTERN_ATTRIBUTES: readonly CombinedAttribute[] = [
  pattern(
    {
      description:
        "Whether unbroken horizontal lines are joined by uprights that never line up the full height of the band, like courses of bricks.",
      key: "isBricks",
      name: "Is Bricks",
    },
    allOf(
      RAILS,
      equals("bettiNumber0Count", 1),
      atLeast(difference(difference("rows", 1), "longestVerticalRunLength"), 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate piece with a single loop and three forks.",
      key: "isBurrs",
      name: "Is Burrs",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 0),
      equals("bettiNumber1Count", 1),
      atLeast("freeEndCount", 1),
      equals("forkCount", 3),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate piece with two or more loops and two or more loose ends.",
      key: "isCages",
      name: "Is Cages",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 0),
      atLeast("bettiNumber1Count", 2),
      atLeast("freeEndCount", 2),
    ),
  ),
  pattern(
    {
      description:
        "Whether lines cross one another, with no fork and no loose end.",
      key: "isCross",
      name: "Is Cross",
    },
    allOf(
      atLeast("crossCount", 1),
      equals("forkCount", 0),
      equals("freeEndCount", 0),
      equals("dotCount", 0),
    ),
  ),
  pattern(
    {
      description:
        "Whether one branching line with corners runs the length of the band and leaves no loose end, short of a honeycomb.",
      key: "isFiligree",
      name: "Is Filigree",
    },
    allOf(
      WEB,
      equals("bettiNumber0Count", 1),
      equals("runningPieceCount", 1),
      atLeast("cornerCount", 1),
      negation("isHoneycomb"),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate closed loop with a single tail.",
      key: "isFlags",
      name: "Is Flags",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 0),
      equals("bettiNumber1Count", 1),
      atLeast("freeEndCount", 1),
      equals("forkCount", 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether upright cells are joined side by side along the band by single steps, with no loose end.",
      key: "isHoneycomb",
      name: "Is Honeycomb",
    },
    allOf(
      WEB,
      equals("bettiNumber0Count", 1),
      equals("runningPieceCount", 1),
      equals(sum("northForkCount", "southForkCount"), 0),
      equals("cornerCount", product(2, "unitColumns")),
      equals("doubleHorizontalEdgeCount", 0),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate piece with a single loop and two forks.",
      key: "isKites",
      name: "Is Kites",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 0),
      equals("bettiNumber1Count", 1),
      atLeast("freeEndCount", 1),
      equals("forkCount", 2),
    ),
  ),
  pattern(
    {
      description:
        "Whether two unbroken horizontal rails, on the top and bottom rows, are joined by rungs the full height of the band.",
      key: "isLadder",
      name: "Is Ladder",
    },
    allOf(
      RAILS,
      equals("bettiNumber0Count", 1),
      equals("longestVerticalRunLength", difference("rows", 1)),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate piece with two or more loops and a single loose end.",
      key: "isLanterns",
      name: "Is Lanterns",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 0),
      atLeast("bettiNumber1Count", 2),
      equals("freeEndCount", 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether lines cross in a grid with no corner and no loose end, holding every row unbroken across the repeat and an upright the full height of the band.",
      key: "isMesh",
      name: "Is Mesh",
    },
    allOf(
      atLeast("crossCount", 1),
      equals("cornerCount", 0),
      equals("freeEndCount", 0),
      equals("dotCount", 0),
      "tileCrossingsEqualRows",
      "longestVerticalRunEqualsRowsMinusOne",
    ),
  ),
  pattern(
    {
      description:
        "Whether straight lines divide the band into panes, some uprights joined by crossbars, with no corner and no loose end.",
      key: "isPanes",
      name: "Is Panes",
    },
    allOf(
      WEB,
      equals("cornerCount", 0),
      atLeast(sum("eastForkCount", "westForkCount"), 1),
    ),
  ),
  pattern(
    {
      description:
        "Whether unbroken horizontal lines stack in two or more separate layers, at least one of them joined by uprights.",
      key: "isRailway",
      name: "Is Railway",
    },
    allOf(RAILS, atLeast("bettiNumber0Count", 2)),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate piece with a single loop and four or more forks.",
      key: "isThistles",
      name: "Is Thistles",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 0),
      equals("bettiNumber1Count", 1),
      atLeast("freeEndCount", 1),
      atLeast("forkCount", 4),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate piece of joined closed loops with no loose end.",
      key: "isWindows",
      name: "Is Windows",
    },
    allOf(WEB, equals("bettiNumber0Count", 1), equals("runningPieceCount", 0)),
  ),
];
