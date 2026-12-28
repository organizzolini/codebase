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

import { CLOSED_STRANDS, OPEN_STRANDS } from "./pattern-bases.constants";

import type { CombinedAttribute } from "../../../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The patterns of strokes that wind three or more turns one way. */
export const SPIRAL_PATTERN_ATTRIBUTES: readonly CombinedAttribute[] = [
  pattern(
    {
      description:
        "Whether every stroke is a separate square spiral, winding one way from its rim to its center.",
      key: "isBoxes",
      name: "Is Boxes",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("rows", 3),
      equals("maxMonotonicTurnLength", product(2, difference("rows", 1))),
      equals(
        "totalTurnCount",
        product("maxMonotonicTurnLength", "bettiNumber0Count"),
      ),
      equals("inflectionCount", 0),
      equals("unitColumns", product("rows", "bettiNumber0Count")),
    ),
  ),
  pattern(
    {
      description:
        "Whether each stroke runs from the center of one square spiral to the center of the next, joining them like links.",
      key: "isChain",
      name: "Is Chain",
    },
    allOf(
      "isSingleArc",
      atLeast("rows", 4),
      equals("unitColumns", "rows"),
      equals("maxMonotonicTurnLength", difference("rows", 1)),
      equals("totalTurnCount", product(2, "maxMonotonicTurnLength")),
      equals("inflectionCount", 1),
      equals("longestHorizontalRunLength", difference("rows", 1)),
    ),
  ),
  pattern(
    {
      description:
        "Whether strokes pair up into square spirals, two hooks wound into each other without touching.",
      key: "isClasps",
      name: "Is Clasps",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("rows", 3),
      equals("maxMonotonicTurnLength", difference("rows", 1)),
      equals(
        "totalTurnCount",
        product("maxMonotonicTurnLength", "bettiNumber0Count"),
      ),
      equals("inflectionCount", 0),
      equals(
        product(2, "unitColumns"),
        product("bettiNumber0Count", sum("rows", 1)),
      ),
      equals("longestHorizontalRunLength", difference("rows", 1)),
      equals("longestVerticalRunLength", difference("rows", 1)),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke winds one way through the same four or more turns, short of a square spiral.",
      key: "isCoils",
      name: "Is Coils",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("maxMonotonicTurnLength", 4),
      equals(
        "totalTurnCount",
        product("maxMonotonicTurnLength", "bettiNumber0Count"),
      ),
      equals("inflectionCount", 0),
      negation("isBoxes"),
      negation("isClasps"),
      negation("isDoubleChain"),
    ),
  ),
  pattern(
    {
      description:
        "Whether two strokes a repeat join square spirals that wind in alternating directions, each from one center to the next.",
      key: "isDoubleChain",
      name: "Is Double Chain",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("rows", 4),
      equals("bettiNumber0Count", 2),
      equals("unitColumns", product(2, difference("rows", 1))),
      equals("maxMonotonicTurnLength", difference("unitColumns", 2)),
      equals(
        "totalTurnCount",
        product("maxMonotonicTurnLength", "bettiNumber0Count"),
      ),
      equals("inflectionCount", 0),
      equals("longestHorizontalRunLength", difference("unitColumns", 1)),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke is a hook, turning three times the same way.",
      key: "isHooks",
      name: "Is Hooks",
    },
    allOf(
      OPEN_STRANDS,
      equals("maxMonotonicTurnLength", 3),
      equals("totalTurnCount", product(3, "bettiNumber0Count")),
      equals("inflectionCount", 0),
      negation("isClasps"),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke curls three or more turns one way, then as many the other, short of a chain, swirl or whirl.",
      key: "isScrolls",
      name: "Is Scrolls",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("maxMonotonicTurnLength", 3),
      equals(
        "totalTurnCount",
        product(2, "maxMonotonicTurnLength", "bettiNumber0Count"),
      ),
      equals("inflectionCount", "bettiNumber0Count"),
      negation("isChain"),
      negation("isSwirl"),
      negation("isWhirl"),
    ),
  ),
  pattern(
    {
      description:
        "Whether one unbroken line runs the length of the band, winding into the center of each square spiral and back out.",
      key: "isSnake",
      name: "Is Snake",
    },
    allOf(
      CLOSED_STRANDS,
      equals("bettiNumber0Count", 1),
      equals("runningPieceCount", 1),
      atLeast("maxMonotonicTurnLength", 3),
      equals("maxMonotonicTurnLength", "unitColumns"),
      equals("totalTurnCount", product(2, "unitColumns")),
      equals("inflectionCount", 2),
      equals("longestHorizontalRunLength", difference("unitColumns", 1)),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke links two square spirals side by side, winding out of one and into the other.",
      key: "isSwirl",
      name: "Is Swirl",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("rows", 3),
      equals("maxMonotonicTurnLength", product(2, difference("rows", 1))),
      equals(
        "totalTurnCount",
        product(2, "maxMonotonicTurnLength", "bettiNumber0Count"),
      ),
      equals("inflectionCount", "bettiNumber0Count"),
      equals(
        "unitColumns",
        product("bettiNumber0Count", difference(product(2, "rows"), 1)),
      ),
    ),
  ),
  pattern(
    {
      description:
        "Whether every stroke winds into the center of a square spiral, turns, and winds back out to the far border.",
      key: "isWhirl",
      name: "Is Whirl",
    },
    allOf(
      OPEN_STRANDS,
      atLeast("rows", 3),
      equals("maxMonotonicTurnLength", "rows"),
      equals("totalTurnCount", product(2, "rows", "bettiNumber0Count")),
      equals("inflectionCount", "bettiNumber0Count"),
      equals("longestHorizontalRunLength", difference("rows", 1)),
    ),
  ),
];
