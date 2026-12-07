import type { WeekdaySeed } from "../../../../astrology.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 7 weekdays, each ruled by a classical planet. */
export const WEEKDAY_SEEDS: readonly WeekdaySeed[] = [
  {
    emoji: "🌛",
    name: "Monday",
    note: "The day of the Moon, named for it, tied to emotion, rhythm and the start of the working week.",
    planet: "Moon",
    rank: 1,
    symbol: "☽",
  },
  {
    emoji: "🥊",
    name: "Tuesday",
    note: "The day of Mars, named for the Norse god Tyr, tied to courage, action and conflict.",
    planet: "Mars",
    rank: 2,
    symbol: "♂",
  },
  {
    emoji: "🤝",
    name: "Wednesday",
    note: "The day of Mercury, named for the god Woden, tied to communication, trade and learning.",
    planet: "Mercury",
    rank: 3,
    symbol: "☿",
  },
  {
    emoji: "🔨",
    name: "Thursday",
    note: "The day of Jupiter, named for the god Thor, tied to growth, luck and authority.",
    planet: "Jupiter",
    rank: 4,
    symbol: "♃",
  },
  {
    emoji: "💖",
    name: "Friday",
    note: "The day of Venus, named for the goddess Frigg, tied to love, beauty and harmony.",
    planet: "Venus",
    rank: 5,
    symbol: "♀",
  },
  {
    emoji: "🧓",
    name: "Saturday",
    note: "The day of Saturn, tied to discipline, structure and the completion of work.",
    planet: "Saturn",
    rank: 6,
    symbol: "♄",
  },
  {
    emoji: "🛋️",
    name: "Sunday",
    note: "The day of the Sun, tied to vitality, rest and renewal.",
    planet: "Sun",
    rank: 7,
    symbol: "☉",
  },
];
