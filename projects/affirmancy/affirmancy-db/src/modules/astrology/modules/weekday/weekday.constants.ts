import type { WeekdaySeed } from "../../astrology.types";

/** The 7 weekdays, each ruled by a classical planet. */
export const WEEKDAY_SEEDS: readonly WeekdaySeed[] = [
  {
    emoji: "🔵",
    name: "Monday",
    note: "Labor",
    planet: "Moon",
    rank: 1,
  },
  {
    emoji: "🟣",
    name: "Tuesday",
    note: "Action",
    planet: "Mars",
    rank: 2,
  },
  {
    emoji: "🟢",
    name: "Wednesday",
    note: "Trade",
    planet: "Mercury",
    rank: 3,
  },
  {
    emoji: "🟤",
    name: "Thursday",
    note: "Insight",
    planet: "Jupiter",
    rank: 4,
  },
  {
    emoji: "🔴",
    name: "Friday",
    note: "End",
    planet: "Venus",
    rank: 5,
  },
  {
    emoji: "🟠",
    name: "Saturday",
    note: "Share",
    planet: "Saturn",
    rank: 6,
  },
  {
    emoji: "🟡",
    name: "Sunday",
    note: "Rest",
    planet: "Sun",
    rank: 7,
  },
];
