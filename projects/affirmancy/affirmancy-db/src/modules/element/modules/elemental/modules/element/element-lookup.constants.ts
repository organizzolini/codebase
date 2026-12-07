import type { LookupSeed } from "../../../../../subject/subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The four seasons and the four festival seasons. */
export const SEASON_SEEDS: readonly LookupSeed[] = [
  {
    emoji: "🌴",
    name: "Summer",
  },
  {
    emoji: "🍂",
    name: "Autumn",
  },
  {
    emoji: "🌷",
    name: "Spring",
  },
  {
    emoji: "🌲",
    name: "Winter",
  },
  {
    name: "Midsummer",
  },
  {
    name: "Mabon",
  },
  {
    name: "Ostara",
  },
  {
    name: "Yule",
  },
];

/** The four times of day. */
export const TIME_OF_DAY_SEEDS: readonly LookupSeed[] = [
  {
    emoji: "🕛",
    name: "Midnight",
  },
  {
    emoji: "🕒",
    name: "Dawn",
  },
  {
    emoji: "🕕",
    name: "Noon",
  },
  {
    emoji: "🕘",
    name: "Dusk",
  },
];

/** The four directions. */
export const DIRECTION_SEEDS: readonly LookupSeed[] = [
  {
    emoji: "⬆️",
    name: "North",
  },
  {
    emoji: "➡️",
    name: "East",
  },
  {
    emoji: "⬇️",
    name: "South",
  },
  {
    emoji: "⬅️",
    name: "West",
  },
];

/** The four operators; the symbol is the compound element sign. */
export const ELEMENT_OPERATOR_SEEDS: readonly LookupSeed[] = [
  {
    name: "Strengthen",
    symbol: "*",
  },
  {
    name: "Weaken",
    symbol: "-",
  },
  {
    name: "Support",
    symbol: "+",
  },
  {
    name: "Neutral",
    symbol: "/",
  },
];
