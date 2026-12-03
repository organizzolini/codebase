import type { AngelicChoirSeed } from "../../christianity.types";

/** The nine angelic choirs, ordered 9 (Seraphim) down to 1 (Angels). */
export const ANGELIC_CHOIR_SEEDS: readonly AngelicChoirSeed[] = [
  {
    emoji: "🪽",
    latinName: "Seraphini",
    name: "Seraphim",
    rank: 9,
    sphere: "First",
  },
  {
    emoji: "👼",
    latinName: "Cherubini",
    name: "Cherubim",
    rank: 8,
    sphere: "First",
  },
  {
    emoji: "🛞",
    latinName: "Throni",
    name: "Ophanim (Thrones)",
    rank: 7,
    slug: "ophanim",
    sphere: "First",
  },
  {
    emoji: "🏰",
    latinName: "Dominationes",
    name: "Dominions",
    rank: 6,
    sphere: "Second",
  },
  {
    emoji: "🦋",
    latinName: "Virtutes",
    name: "Virtues",
    rank: 5,
    sphere: "Second",
  },
  {
    emoji: "🪖",
    latinName: "Potestates",
    name: "Authorities (Powers)",
    rank: 4,
    slug: "authorities",
    sphere: "Second",
  },
  {
    emoji: "🧾",
    latinName: "Principatus",
    name: "Principals (Principalities)",
    rank: 3,
    slug: "principals",
    sphere: "Third",
  },
  {
    emoji: "❤️‍🔥",
    latinName: "Archangeli",
    name: "Archangels",
    rank: 2,
    sphere: "Third",
  },
  {
    emoji: "💌",
    latinName: "Angeli",
    name: "Angels",
    rank: 1,
    sphere: "Third",
  },
];
