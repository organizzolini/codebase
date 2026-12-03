import type { SinSeed } from "../../christianity.types";

/** The seven deadly sins, each paired with the virtue that opposes it. */
export const SIN_SEEDS: readonly SinSeed[] = [
  {
    emoji: "😤",
    latinName: "Superbia",
    name: "Pride",
    rank: 1,
    virtue: "Humility",
  },
  {
    emoji: "👀",
    latinName: "Invidia",
    name: "Envy",
    rank: 2,
    virtue: "Kindness",
  },
  {
    emoji: "💢",
    latinName: "Ira",
    name: "Wrath",
    rank: 3,
    virtue: "Patience",
  },
  {
    emoji: "🦥",
    latinName: "Acedia",
    name: "Sloth",
    rank: 4,
    virtue: "Diligence",
  },
  {
    emoji: "💰",
    latinName: "Avaritia",
    name: "Greed",
    rank: 5,
    virtue: "Charity",
  },
  {
    emoji: "🍖",
    latinName: "Gula",
    name: "Gluttony",
    rank: 6,
    virtue: "Temperance",
  },
  {
    emoji: "💋",
    latinName: "Luxuria",
    name: "Lust",
    rank: 7,
    virtue: "Chastity",
  },
];
