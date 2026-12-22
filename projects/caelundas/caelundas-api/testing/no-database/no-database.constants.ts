import { type Mock, vi } from "vitest";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";

import type { GraphQLData } from "@codebase/interface";

// 🔐 Private Constants

// 🌟 Stars

const VEGA: GraphQLData<Star> = {
  colorIndex: 0,
  declinationDegrees: 38.8,
  hipparcosNumber: 91_262,
  magnitude: 0.03,
  name: "Vega",
  rightAscensionHours: 18.6,
};

const FAINT: GraphQLData<Star> = {
  colorIndex: 0.9,
  declinationDegrees: 56.4,
  hipparcosNumber: 62_956,
  magnitude: 5.5,
  name: null,
  rightAscensionHours: 12.9,
};

/** Catalog stars, so a Postgres-free sky has stars to draw. */
const STARS: GraphQLData<Star>[] = [
  VEGA,
  {
    colorIndex: 1.2,
    declinationDegrees: 19.2,
    hipparcosNumber: 69_673,
    magnitude: -0.05,
    name: "Arcturus",
    rightAscensionHours: 14.26,
  },
  {
    colorIndex: 0.6,
    declinationDegrees: 89.3,
    hipparcosNumber: 11_767,
    magnitude: 2,
    name: "Polaris",
    rightAscensionHours: 2.5,
  },
  FAINT,
];

/** Lyra, with an edge from Vega to a faint star. */
const LYRA: GraphQLData<Constellation> = {
  designation: "Lyr",
  edges: [
    {
      constellationId: "Lyr",
      source: VEGA,
      sourceNode: 91_262,
      target: FAINT,
      targetNode: 62_956,
    },
  ],
  isZodiac: false,
  name: "Lyra",
};

/** Cygnus, which borders Lyra. */
const CYGNUS: GraphQLData<Constellation> = {
  designation: "Cyg",
  edges: [],
  isZodiac: false,
  name: "Cygnus",
};

/** The border between Lyra and Cygnus. */
const LYRA_CYGNUS: GraphQLData<ConstellationBoundary> = {
  firstConstellationId: "Cyg",
  points: [
    [18.5, 30],
    [19.5, 30],
    [19.5, 40],
  ],
  secondConstellationId: "Lyr",
  sequence: 0,
};

// 🗄️ Data source

const READS = new Map<unknown, unknown[]>([
  [Constellation, [LYRA, CYGNUS]],
  [ConstellationBoundary, [LYRA_CYGNUS]],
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
