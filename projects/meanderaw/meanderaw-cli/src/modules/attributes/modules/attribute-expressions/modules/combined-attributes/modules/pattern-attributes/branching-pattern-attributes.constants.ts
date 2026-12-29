import {
  allOf,
  anyOf,
  atLeast,
  difference,
  equals,
  negation,
  pattern,
  product,
} from "../../../../attribute-expressions.utilities";

import { FORKED_PIECE, JUNCTIONS } from "./pattern-bases.constants";

import type { CombinedAttribute } from "../../../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The patterns of strokes that branch and close no loop of their own. */
export const BRANCHING_PATTERN_ATTRIBUTES: readonly CombinedAttribute[] = [
  pattern(
    {
      description:
        "Whether each repeat is one separate branching piece with two forks and no loop, short of a comb or a girder.",
      key: "isAntlers",
      name: "Is Antlers",
    },
    allOf(
      FORKED_PIECE,
      equals("bettiNumber1Count", 0),
      equals("forkCount", 2),
      negation("isComb"),
      negation("isGirders"),
    ),
  ),
  pattern(
    {
      description:
        "Whether one straight beam runs the length of the band with a pillar the full height of the band at every column.",
      key: "isArcade",
      name: "Is Arcade",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 1),
      equals("bettiNumber1Count", 1),
      equals("totalTurnCount", 0),
      equals("northEdgeCount", product("unitColumns", difference("rows", 1))),
      anyOf(
        equals("eastForkCount", "forkCount"),
        equals("westForkCount", "forkCount"),
        equals("northForkCount", "forkCount"),
        equals("southForkCount", "forkCount"),
      ),
    ),
  ),
  pattern(
    {
      description:
        "Whether one unbroken line runs the length of the band and forks three times a repeat, short of an arcade.",
      key: "isBrambles",
      name: "Is Brambles",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 1),
      equals("bettiNumber1Count", 1),
      equals("forkCount", 3),
      negation("isArcade"),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate branching piece with three forks and no loop, short of a comb.",
      key: "isBranches",
      name: "Is Branches",
    },
    allOf(
      FORKED_PIECE,
      equals("bettiNumber1Count", 0),
      equals("forkCount", 3),
      negation("isComb"),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one straight spine with three or more straight teeth, all on the same side.",
      key: "isComb",
      name: "Is Comb",
    },
    allOf(
      FORKED_PIECE,
      equals("bettiNumber1Count", 0),
      equals("totalTurnCount", 2),
      anyOf(
        allOf(
          equals("eastForkCount", "forkCount"),
          equals("southEastCornerCount", 1),
          equals("northEastCornerCount", 1),
        ),
        allOf(
          equals("westForkCount", "forkCount"),
          equals("southWestCornerCount", 1),
          equals("northWestCornerCount", 1),
        ),
        allOf(
          equals("northForkCount", "forkCount"),
          equals("northWestCornerCount", 1),
          equals("northEastCornerCount", 1),
        ),
        allOf(
          equals("southForkCount", "forkCount"),
          equals("southEastCornerCount", 1),
          equals("southWestCornerCount", 1),
        ),
      ),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate branching piece with a single fork and no loop, short of a comb.",
      key: "isFork",
      name: "Is Fork",
    },
    allOf(
      FORKED_PIECE,
      equals("bettiNumber1Count", 0),
      equals("forkCount", 1),
      negation("isComb"),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate I or H: two straight strokes joined by a straight crosspiece.",
      key: "isGirders",
      name: "Is Girders",
    },
    allOf(
      FORKED_PIECE,
      equals("bettiNumber1Count", 0),
      equals("forkCount", 2),
      equals("totalTurnCount", 0),
      negation(
        anyOf(
          equals("eastForkCount", "forkCount"),
          equals("westForkCount", "forkCount"),
          equals("northForkCount", "forkCount"),
          equals("southForkCount", "forkCount"),
        ),
      ),
    ),
  ),
  pattern(
    {
      description:
        "Whether one unbroken line runs the length of the band and forks four or more times a repeat, short of an arcade.",
      key: "isHedges",
      name: "Is Hedges",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 1),
      equals("bettiNumber1Count", 1),
      atLeast("forkCount", 4),
      negation("isArcade"),
    ),
  ),
  pattern(
    {
      description:
        "Whether one unbroken line runs the length of the band and forks once a repeat, short of an arcade.",
      key: "isSprouts",
      name: "Is Sprouts",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 1),
      equals("bettiNumber1Count", 1),
      equals("forkCount", 1),
      negation("isArcade"),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is two separate Ts, one upright and one upside down.",
      key: "isTees",
      name: "Is Tees",
    },
    allOf(
      JUNCTIONS,
      equals("bettiNumber0Count", 2),
      equals("bettiNumber1Count", 0),
      equals("forkCount", 2),
      equals("totalTurnCount", 0),
      equals("embeddedUCount", 0),
      equals("topBorderTouchCount", 2),
      equals("bottomBorderTouchCount", 2),
    ),
  ),
  pattern(
    {
      description:
        "Whether each repeat is one separate branching piece with four or more forks and no loop, short of a comb.",
      key: "isThicket",
      name: "Is Thicket",
    },
    allOf(
      FORKED_PIECE,
      equals("bettiNumber1Count", 0),
      atLeast("forkCount", 4),
      negation("isComb"),
    ),
  ),
  pattern(
    {
      description:
        "Whether one unbroken line runs the length of the band and forks twice a repeat, short of an arcade.",
      key: "isVines",
      name: "Is Vines",
    },
    allOf(
      FORKED_PIECE,
      equals("runningPieceCount", 1),
      equals("bettiNumber1Count", 1),
      equals("forkCount", 2),
      negation("isArcade"),
    ),
  ),
];
