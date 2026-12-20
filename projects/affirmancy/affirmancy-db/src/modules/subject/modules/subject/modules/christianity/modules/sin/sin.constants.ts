import type { SinSeed } from "../../christianity.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The seven deadly sins, each paired with the virtue that opposes it. */
export const SIN_SEEDS: readonly SinSeed[] = [
  {
    emoji: "😤",
    latinName: "Superbia",
    name: "Pride",
    note: "One of the seven deadly sins, an inflated love of oneself, often called the root of the others.",
    rank: 1,
    virtue: "Humility",
  },
  {
    emoji: "👀",
    latinName: "Invidia",
    name: "Envy",
    note: "One of the seven deadly sins, resentment at another person's good.",
    rank: 2,
    virtue: "Kindness",
  },
  {
    emoji: "💢",
    latinName: "Ira",
    name: "Wrath",
    note: "One of the seven deadly sins, uncontrolled anger and the wish for revenge.",
    rank: 3,
    virtue: "Patience",
  },
  {
    emoji: "🦥",
    latinName: "Acedia",
    name: "Sloth",
    note: "One of the seven deadly sins, laziness and neglect of one's duties.",
    rank: 4,
    virtue: "Diligence",
  },
  {
    emoji: "💰",
    latinName: "Avaritia",
    name: "Greed",
    note: "One of the seven deadly sins, an excessive desire for wealth and possessions.",
    rank: 5,
    virtue: "Charity",
  },
  {
    emoji: "🍖",
    latinName: "Gula",
    name: "Gluttony",
    note: "One of the seven deadly sins, overindulgence in food and drink.",
    rank: 6,
    virtue: "Temperance",
  },
  {
    emoji: "💋",
    latinName: "Luxuria",
    name: "Lust",
    note: "One of the seven deadly sins, excessive or disordered desire.",
    rank: 7,
    virtue: "Chastity",
  },
];
