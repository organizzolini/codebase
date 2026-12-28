import type {
  PointCondition,
  PointCount,
} from "./point-count-attributes.types";
import type { MatrixPointArm } from "@codebase/meanderaw-core";

// 🔐 Private Constants

/** The letter a formula spells each arm with. */
const ARM_LETTERS = { east: "E", north: "N", south: "S", west: "W" } as const;

/** The count of points in M meeting `condition`, in LaTeX. */
const pointsWhere = (condition: string): string =>
  String.raw`\left|\{\, p \in M : ${condition} \,\}\right|`;

/** Counts the points carrying `arm`, whatever their other arms. */
const carrying = (arm: MatrixPointArm): PointCondition => ({
  formula: pointsWhere(String.raw`${ARM_LETTERS[arm]} \in \text{arms}(p)`),
  isCounted: (point) => point[arm],
});

/** Counts the points carrying exactly `arms`, spelled in that order. */
const exactly = (...arms: MatrixPointArm[]): PointCondition => ({
  formula: pointsWhere(
    String.raw`\text{arms}(p) = \{${arms.map((arm) => ARM_LETTERS[arm]).join(", ")}\}`,
  ),
  isCounted: ({ east, north, south, west }) =>
    east === arms.includes("east") &&
    north === arms.includes("north") &&
    south === arms.includes("south") &&
    west === arms.includes("west"),
});

// 🔑 Public Constants

/** Every count of single points. */
export const POINT_COUNTS: readonly PointCount[] = [
  {
    description: "The number of points that carry no ink in any direction.",
    key: "dotCount",
    name: "Dot Count",
    ...exactly(),
    formula: pointsWhere(String.raw`\text{arms}(p) = \varnothing`),
  },
  {
    description:
      "The number of points that carry at least one arm of ink — every point that is not a bare dot.",
    formula: pointsWhere(String.raw`\text{arms}(p) \neq \varnothing`),
    isCounted: ({ east, north, south, west }) => east || north || south || west,
    key: "inkPointCount",
    name: "Ink Point Count",
  },
  {
    description:
      "The number of points carrying an east arm, whatever other arms they carry.",
    key: "eastEdgeCount",
    name: "East Edge Count",
    ...carrying("east"),
  },
  {
    description:
      "The number of points carrying a north arm, whatever other arms they carry.",
    key: "northEdgeCount",
    name: "North Edge Count",
    ...carrying("north"),
  },
  {
    description:
      "The number of points carrying a south arm, whatever other arms they carry.",
    key: "southEdgeCount",
    name: "South Edge Count",
    ...carrying("south"),
  },
  {
    description:
      "The number of points carrying a west arm, whatever other arms they carry.",
    key: "westEdgeCount",
    name: "West Edge Count",
    ...carrying("west"),
  },
  {
    description:
      "The number of points whose ink runs straight through east and west, with no north or south arm.",
    key: "doubleHorizontalEdgeCount",
    name: "Double Horizontal Edge Count",
    ...exactly("east", "west"),
  },
  {
    description:
      "The number of points whose ink runs straight through north and south, with no east or west arm.",
    key: "doubleVerticalEdgeCount",
    name: "Double Vertical Edge Count",
    ...exactly("north", "south"),
  },
  {
    description:
      "The number of corner points whose ink leaves by north and east only (└).",
    key: "northEastCornerCount",
    name: "North-East Corner Count",
    ...exactly("north", "east"),
  },
  {
    description:
      "The number of corner points whose ink leaves by north and west only (┘).",
    key: "northWestCornerCount",
    name: "North-West Corner Count",
    ...exactly("north", "west"),
  },
  {
    description:
      "The number of corner points whose ink leaves by south and east only (┌).",
    key: "southEastCornerCount",
    name: "South-East Corner Count",
    ...exactly("south", "east"),
  },
  {
    description:
      "The number of corner points whose ink leaves by south and west only (┐).",
    key: "southWestCornerCount",
    name: "South-West Corner Count",
    ...exactly("south", "west"),
  },
  {
    description:
      "The number of fork points whose ink leaves by north, south, and east only (├).",
    key: "eastForkCount",
    name: "East Fork Count",
    ...exactly("north", "south", "east"),
  },
  {
    description:
      "The number of fork points whose ink leaves by north, east, and west only (┴).",
    key: "northForkCount",
    name: "North Fork Count",
    ...exactly("north", "east", "west"),
  },
  {
    description:
      "The number of fork points whose ink leaves by south, east, and west only (┬).",
    key: "southForkCount",
    name: "South Fork Count",
    ...exactly("south", "east", "west"),
  },
  {
    description:
      "The number of fork points whose ink leaves by north, south, and west only (┤).",
    key: "westForkCount",
    name: "West Fork Count",
    ...exactly("north", "south", "west"),
  },
  {
    description:
      "The number of cross points whose ink leaves by all four arms (┼).",
    key: "crossCount",
    name: "Cross Count",
    ...exactly("north", "south", "east", "west"),
  },
];
