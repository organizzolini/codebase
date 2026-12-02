import type { WeekdaySeed } from "../../astrology.types";

/** The 7 weekdays, each ruled by a classical planet. */
export const WEEKDAY_SEEDS: readonly WeekdaySeed[] = [
  {
    emoji: "🔵",
    meaning: "Labor",
    name: "Monday",
    order: 1,
    planet: "Moon",
    slug: "monday",
  },
  {
    emoji: "🟣",
    meaning: "Action",
    name: "Tuesday",
    order: 2,
    planet: "Mars",
    slug: "tuesday",
  },
  {
    emoji: "🟢",
    meaning: "Trade",
    name: "Wednesday",
    order: 3,
    planet: "Mercury",
    slug: "wednesday",
  },
  {
    emoji: "🟣",
    meaning: "Insight",
    name: "Thursday",
    order: 4,
    planet: "Jupiter",
    slug: "thursday",
  },
  {
    emoji: "🔴",
    meaning: "End",
    name: "Friday",
    order: 5,
    planet: "Venus",
    slug: "friday",
  },
  {
    emoji: "🟠",
    meaning: "Share",
    name: "Saturday",
    order: 6,
    planet: "Saturn",
    slug: "saturday",
  },
  {
    emoji: "🟡",
    meaning: "Rest",
    name: "Sunday",
    order: 7,
    planet: "Sun",
    slug: "sunday",
  },
];
