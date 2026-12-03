import type { HandRegionSeed } from "../../hand.types";

/** The eight hand regions: five mounts, Side, Palm and Back. */
export const HAND_REGION_SEEDS: readonly HandRegionSeed[] = [
  {
    emoji: "👍",
    finger: "Thumb",
    name: "Thumb Mount",
    planet: "Venus",
    rank: 1,
  },
  {
    emoji: "👉",
    finger: "Pointer",
    name: "Pointer Mount",
    planet: "Jupiter",
    rank: 2,
  },
  {
    emoji: "🖕",
    finger: "Middle",
    name: "Middle Mount",
    planet: "Saturn",
    rank: 3,
  },
  {
    emoji: "💍",
    finger: "Ring",
    name: "Ring Mount",
    planet: "Sun",
    rank: 4,
  },
  {
    emoji: "🎀",
    finger: "Pinky",
    name: "Pinky Mount",
    planet: "Mercury",
    rank: 5,
  },
  {
    emoji: "🥋",
    finger: null,
    name: "Side",
    planet: "Moon",
    rank: 6,
  },
  {
    emoji: "🫴",
    finger: null,
    name: "Palm",
    planet: null,
    rank: 7,
  },
  {
    emoji: "🤚",
    finger: null,
    name: "Back",
    planet: null,
    rank: 8,
  },
];
