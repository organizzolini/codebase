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

/** The named patterns that branch or cross, or are drawn from straight runs. */
export const BRANCHING_PATTERN_ATTRIBUTES: readonly CombinedAttribute[] = [
  combined(
    {
      category: "compound",
      description:
        "Whether the unit has no cross or bare dot, at least two forks, exactly as many free ends as forks, at least one loop, and a vertical run rows - 1 edges long.",
      field: "pattern",
      key: "isArcade",
      name: "Is Arcade",
      valueType: "boolean",
    },
    allOf(
      equals("crossCount", 0),
      equals("dotCount", 0),
      atLeast("forkCount", 2),
      "freeEndsEqualForks",
      atLeast("bettiNumber1Count", 1),
      "longestVerticalRunEqualsRowsMinusOne",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether no point carries an east arm, no point is a bare dot, and the longest vertical run spans rows - 1 edges.",
      field: "pattern",
      key: "isBars",
      name: "Is Bars",
      valueType: "boolean",
    },
    allOf(
      atLeast("edgeCount", 1),
      equals("eastEdgeCount", 0),
      equals("dotCount", 0),
      "longestVerticalRunEqualsRowsMinusOne",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit is one acyclic component with no cross, at least two forks, and at most two quarter turns.",
      field: "pattern",
      key: "isComb",
      name: "Is Comb",
      valueType: "boolean",
    },
    allOf(
      equals("bettiNumber0Count", 1),
      equals("bettiNumber1Count", 0),
      equals("crossCount", 0),
      atLeast("forkCount", 2),
      "totalTurnCountIsAtMostTwo",
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit holds at least one cross point and no fork, free end, or bare dot.",
      field: "pattern",
      key: "isCross",
      name: "Is Cross",
      valueType: "boolean",
    },
    allOf(
      atLeast("crossCount", 1),
      equals("forkCount", 0),
      equals("freeEndCount", 0),
      equals("dotCount", 0),
    ),
  ),
  combined(
    {
      category: "compound",
      description: "Whether no point of the repeating unit carries ink.",
      field: "pattern",
      key: "isDots",
      name: "Is Dots",
      valueType: "boolean",
    },
    equals("inkPointCount", 0),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the repeating unit is one acyclic component with exactly one fork, no cross, three free ends, no bare dots, and is not a comb.",
      field: "pattern",
      key: "isFork",
      name: "Is Fork",
      valueType: "boolean",
    },
    allOf(
      equals("bettiNumber0Count", 1),
      equals("bettiNumber1Count", 0),
      equals("forkCount", 1),
      equals("crossCount", 0),
      equals("freeEndCount", 3),
      equals("dotCount", 0),
      negation("isComb"),
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether no point carries a north arm and the band holds exactly one independent loop per row, so every row is an unbroken horizontal line.",
      field: "pattern",
      key: "isLines",
      name: "Is Lines",
      valueType: "boolean",
    },
    allOf(equals("northEdgeCount", 0), "independentCyclesEqualRows"),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the unit holds a cross, no corner, no free end, and no bare dot, crosses the tile edge once per row, and runs a vertical line rows - 1 edges long.",
      field: "pattern",
      key: "isMesh",
      name: "Is Mesh",
      valueType: "boolean",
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
  combined(
    {
      category: "compound",
      description:
        "Whether the repeating unit is one acyclic component with at least two forks, no cross, no bare dots, and is neither a comb nor an arcade.",
      field: "pattern",
      key: "isPureTree",
      name: "Is Pure Tree",
      valueType: "boolean",
    },
    allOf(
      equals("bettiNumber0Count", 1),
      equals("bettiNumber1Count", 0),
      atLeast("forkCount", 2),
      equals("crossCount", 0),
      equals("dotCount", 0),
      negation("isComb"),
      negation("isArcade"),
    ),
  ),
];
