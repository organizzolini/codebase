import type { HandRegionSeed } from "../../hand.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The eight hand regions: five mounts, Side, Palm and Back. */
export const HAND_REGION_SEEDS: readonly HandRegionSeed[] = [
  {
    emoji: "👍",
    finger: "Thumb",
    name: "Thumb Mount",
    note: "The fleshy pad at the base of the thumb, the Mount of Venus, read in palmistry as love and vitality.",
    planet: "Venus",
    rank: 1,
    symbol: "♀",
  },
  {
    emoji: "👉",
    finger: "Pointer",
    name: "Pointer Mount",
    note: "The pad below the pointer finger, the Mount of Jupiter, read in palmistry as ambition and leadership.",
    planet: "Jupiter",
    rank: 2,
    symbol: "♃",
  },
  {
    emoji: "🖖",
    finger: "Middle",
    name: "Middle Mount",
    note: "The pad below the middle finger, the Mount of Saturn, read in palmistry as responsibility and caution.",
    planet: "Saturn",
    rank: 3,
    symbol: "♄",
  },
  {
    emoji: "🖐️💍",
    finger: "Ring",
    name: "Ring Mount",
    note: "The pad below the ring finger, the Mount of the Sun, read in palmistry as creativity and recognition.",
    planet: "Sun",
    rank: 4,
    symbol: "☉",
  },
  {
    emoji: "🎀",
    finger: "Pinky",
    name: "Pinky Mount",
    note: "The pad below the little finger, the Mount of Mercury, read in palmistry as communication and wit.",
    planet: "Mercury",
    rank: 5,
    symbol: "☿",
  },
  {
    emoji: "🥋",
    finger: null,
    name: "Side",
    note: "The outer edge of the palm opposite the thumb, the Mount of the Moon, read in palmistry as imagination.",
    planet: "Moon",
    rank: 6,
    symbol: "☽",
  },
  {
    emoji: "🫴",
    finger: null,
    name: "Palm",
    note: "The inner surface of the hand, where palmistry reads the major lines.",
    planet: null,
    rank: 7,
  },
  {
    emoji: "🤚",
    finger: null,
    name: "Back",
    note: "The back of the hand, the side opposite the palm.",
    planet: null,
    rank: 8,
  },
];
