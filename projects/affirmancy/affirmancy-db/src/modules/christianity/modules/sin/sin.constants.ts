import type { SinSeed } from "../../christianity.types";

/** The seven deadly sins, each paired with the virtue that opposes it. */
export const SIN_SEEDS: readonly SinSeed[] = [
  {
    emoji: "😤",
    latinName: "Superbia",
    name: "Pride",
    order: 1,
    slug: "pride",
    virtue: "Humility",
  },
  {
    emoji: "👀",
    latinName: "Invidia",
    name: "Envy",
    order: 2,
    slug: "envy",
    virtue: "Kindness",
  },
  {
    emoji: "💢",
    latinName: "Ira",
    name: "Wrath",
    order: 3,
    slug: "wrath",
    virtue: "Patience",
  },
  {
    emoji: "🦥",
    latinName: "Acedia",
    name: "Sloth",
    order: 4,
    slug: "sloth",
    virtue: "Diligence",
  },
  {
    emoji: "💰",
    latinName: "Avaritia",
    name: "Greed",
    order: 5,
    slug: "greed",
    virtue: "Charity",
  },
  {
    emoji: "🍖",
    latinName: "Gula",
    name: "Gluttony",
    order: 6,
    slug: "gluttony",
    virtue: "Temperance",
  },
  {
    emoji: "💋",
    latinName: "Luxuria",
    name: "Lust",
    order: 7,
    slug: "lust",
    virtue: "Chastity",
  },
];
