import type { AstrologyPlanetSeed } from "../../../../astrology.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 10 planets, Sun to Pluto. */
export const ASTROLOGY_PLANET_SEEDS: readonly AstrologyPlanetSeed[] = [
  {
    emoji: "☀️",
    metal: "Gold",
    name: "Sun",
    note: "Sun stands for ego, basic personality, consciousness, vitality and stamina.",
    rank: 1,
    symbol: "☉",
  },
  {
    emoji: "🌙",
    metal: "Silver",
    name: "Moon",
    note: "Moon stands for unconsciousness, emotions, instincts, habits, moods and creativity.",
    rank: 2,
    symbol: "☽",
  },
  {
    emoji: "✉️",
    metal: "Mercury",
    name: "Mercury",
    note: "Mercury stands for mind, communication, intellect, reason, language and intelligence.",
    rank: 3,
    symbol: "☿",
  },
  {
    emoji: "💗",
    metal: "Copper",
    name: "Venus",
    note: "Venus stands for attraction, love, relationships, art, beauty and harmony.",
    rank: 4,
    symbol: "♀",
  },
  {
    emoji: "⚔️",
    metal: "Iron",
    name: "Mars",
    note: "Mars stands for aggression, sex, action, desire, competition, courage and passion.",
    rank: 5,
    symbol: "♂",
  },
  {
    emoji: "🌩️",
    metal: "Tin",
    name: "Jupiter",
    note: "Jupiter stands for luck, growth, expansion, optimism, abundance and understanding.",
    rank: 6,
    symbol: "♃",
  },
  {
    emoji: "🪐",
    metal: "Lead",
    name: "Saturn",
    note: "Saturn stands for structure, law, restriction, discipline, responsibility, obligation and ambition.",
    rank: 7,
    symbol: "♄",
  },
  {
    emoji: "🌪️",
    metal: null,
    name: "Uranus",
    note: "Uranus stands for eccentricity, unpredictable changes, rebellion and reformation.",
    rank: 8,
    symbol: "♅",
  },
  {
    emoji: "🔱",
    metal: null,
    name: "Neptune",
    note: "Neptune stands for dreams, intuition, mysticism, imagination and delusions.",
    rank: 9,
    symbol: "♆",
  },
  {
    emoji: "🌋",
    metal: null,
    name: "Pluto",
    note: "Pluto stands for transformation, power, death, rebirth and evolution.",
    rank: 10,
    symbol: "♇",
  },
];
