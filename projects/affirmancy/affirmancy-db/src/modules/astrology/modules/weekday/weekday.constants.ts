import type { WeekdaySeed } from "../../astrology.types";

/** The 7 weekdays, each ruled by a classical planet. */
export const WEEKDAY_SEEDS: readonly WeekdaySeed[] = [
  {
    emoji: "🔵",
    meaning: "Labor",
    name: "Monday",
    planet: "Moon",
    rank: 1,
  },
  {
    emoji: "🟣",
    meaning: "Action",
    name: "Tuesday",
    planet: "Mars",
    rank: 2,
  },
  {
    emoji: "🟢",
    meaning: "Trade",
    name: "Wednesday",
    planet: "Mercury",
    rank: 3,
  },
  {
    emoji: "🟣",
    meaning: "Insight",
    name: "Thursday",
    planet: "Jupiter",
    rank: 4,
  },
  {
    emoji: "🔴",
    meaning: "End",
    name: "Friday",
    planet: "Venus",
    rank: 5,
  },
  {
    emoji: "🟠",
    meaning: "Share",
    name: "Saturday",
    planet: "Saturn",
    rank: 6,
  },
  {
    emoji: "🟡",
    meaning: "Rest",
    name: "Sunday",
    planet: "Sun",
    rank: 7,
  },
];
