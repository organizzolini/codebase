import { type Mock, vi } from "vitest";

import { Constellation, ConstellationEdge, Star } from "@codebase/caelundas-db";

// 🔐 Private Constants

// 🌟 Stars

const VEGA: Star = Object.assign(new Star(), {
  colorIndex: 0,
  declinationDegrees: 38.8,
  hipparcosNumber: 91_262,
  magnitude: 0.03,
  rightAscensionHours: 18.6,
});

const FAINT: Star = Object.assign(new Star(), {
  colorIndex: 0.9,
  declinationDegrees: 56.4,
  hipparcosNumber: 62_956,
  magnitude: 5.5,
  rightAscensionHours: 12.9,
});

/** Catalog stars, so a Postgres-free sky has stars to draw. */
const STARS: Star[] = [
  VEGA,
  Object.assign(new Star(), {
    colorIndex: 1.2,
    declinationDegrees: 19.2,
    hipparcosNumber: 69_673,
    magnitude: -0.05,
    rightAscensionHours: 14.26,
  }),
  Object.assign(new Star(), {
    colorIndex: 0.6,
    declinationDegrees: 89.3,
    hipparcosNumber: 11_767,
    magnitude: 2,
    rightAscensionHours: 2.5,
  }),
  FAINT,
];

/** Lyra, with an edge from Vega to a faint star. */
const LYRA: Constellation = Object.assign(new Constellation(), {
  designation: "Lyr",
  edges: [
    Object.assign(new ConstellationEdge(), {
      constellationId: "Lyr",
      source: VEGA,
      sourceNode: 91_262,
      target: FAINT,
      targetNode: 62_956,
    }),
  ],
  isZodiac: false,
  name: "Lyra",
});

// 🗄️ Data source

const READS = new Map<unknown, unknown[]>([
  [Constellation, [LYRA]],
  [Star, STARS],
]);

// 🔑 Public Constants

/** Answers reads without a database: stars, and one constellation. */
export const NO_DATABASE_DATA_SOURCE = {
  entityMetadatas: [],
  getRepository: (
    target: unknown,
  ): { find: Mock<() => Promise<unknown[]>> } => ({
    find: vi
      .fn<() => Promise<unknown[]>>()
      .mockResolvedValue(READS.get(target) ?? []),
  }),
  options: { type: "postgres" },
};
