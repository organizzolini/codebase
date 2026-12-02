import type { HandRegionSeed } from "./hand.types";

/** The eight regions of the hand: five mounts, the Side, the Palm and the Back. */
export const HAND_REGION_SEEDS: readonly HandRegionSeed[] = [
  {
    emoji: "👍",
    finger: "Thumb",
    name: "Thumb Mount",
    order: 1,
    planet: "Venus",
    slug: "thumb-mount",
  },
  {
    emoji: "👉",
    finger: "Pointer",
    name: "Pointer Mount",
    order: 2,
    planet: "Jupiter",
    slug: "pointer-mount",
  },
  {
    emoji: "🖕",
    finger: "Middle",
    name: "Middle Mount",
    order: 3,
    planet: "Saturn",
    slug: "middle-mount",
  },
  {
    emoji: "💍",
    finger: "Ring",
    name: "Ring Mount",
    order: 4,
    planet: "Sun",
    slug: "ring-mount",
  },
  {
    emoji: "🎀",
    finger: "Pinky",
    name: "Pinky Mount",
    order: 5,
    planet: "Mercury",
    slug: "pinky-mount",
  },
  {
    emoji: "🥋",
    finger: null,
    name: "Side",
    order: 6,
    planet: "Moon",
    slug: "side",
  },
  {
    emoji: "🫴",
    finger: null,
    name: "Palm",
    order: 7,
    planet: null,
    slug: "palm",
  },
  {
    emoji: "🤚",
    finger: null,
    name: "Back",
    order: 8,
    planet: null,
    slug: "back",
  },
];
