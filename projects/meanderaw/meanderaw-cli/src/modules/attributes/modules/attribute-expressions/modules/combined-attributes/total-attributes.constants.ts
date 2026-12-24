import {
  allOf,
  combined,
  equals,
  product,
  quotient,
  sum,
} from "../../attribute-expressions.utilities";

import type { CombinedAttribute } from "../../attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The sums and ratios, and the closed loop and single arc. */
export const TOTAL_ATTRIBUTES: readonly CombinedAttribute[] = [
  combined(
    {
      category: "submatrix",
      description:
        "The number of corner points — ink turning through exactly two perpendicular arms — in any of the four orientations.",
      key: "cornerCount",
      name: "Corner Count",
      section: "Measures",
      submatrix: { columns: 1, rows: 1 },
      valueType: "number",
    },
    sum(
      "northEastCornerCount",
      "northWestCornerCount",
      "southEastCornerCount",
      "southWestCornerCount",
    ),
  ),
  combined(
    {
      category: "submatrix",
      description:
        "The fraction of a Code's points that carry ink, zero when the Code has no points.",
      key: "density",
      name: "Density",
      section: "Measures",
      submatrix: { columns: 1, rows: 1 },
      valueType: "number",
    },
    quotient("inkPointCount", product("rows", "unitColumns")),
  ),
  combined(
    {
      category: "submatrix",
      description:
        "The number of edges a Code's ink carries, counted as half the sum of every point's own arm count.",
      key: "edgeCount",
      name: "Edge Count",
      section: "Measures",
      submatrix: { columns: 1, rows: 1 },
      valueType: "number",
    },
    quotient(
      sum("northEdgeCount", "southEdgeCount", "eastEdgeCount", "westEdgeCount"),
      2,
    ),
  ),
  combined(
    {
      category: "submatrix",
      description:
        "The number of fork points — ink leaving by exactly three arms — in any of the four orientations.",
      key: "forkCount",
      name: "Fork Count",
      section: "Measures",
      submatrix: { columns: 1, rows: 1 },
      valueType: "number",
    },
    sum("northForkCount", "southForkCount", "eastForkCount", "westForkCount"),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the repeating unit is one junction-free closed loop: one component, exactly one cycle, and no free ends.",
      field: "trait",
      key: "isClosedLoop",
      name: "Is Closed Loop",
      valueType: "boolean",
    },
    allOf(
      equals("bettiNumber0Count", 1),
      equals("bettiNumber1Count", 1),
      equals("freeEndCount", 0),
      equals("forkCount", 0),
      equals("crossCount", 0),
    ),
  ),
  combined(
    {
      category: "compound",
      description:
        "Whether the repeating unit is one junction-free open arc: one component, no cycle, and exactly two free ends.",
      field: "trait",
      key: "isSingleArc",
      name: "Is Single Arc",
      valueType: "boolean",
    },
    allOf(
      equals("bettiNumber0Count", 1),
      equals("bettiNumber1Count", 0),
      equals("freeEndCount", 2),
      equals("forkCount", 0),
      equals("crossCount", 0),
    ),
  ),
];
