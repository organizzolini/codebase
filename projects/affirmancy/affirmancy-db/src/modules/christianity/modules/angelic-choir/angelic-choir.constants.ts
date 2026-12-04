import type { AngelicChoirSeed } from "../../christianity.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The nine angelic choirs, ordered 9 (Seraphim) down to 1 (Angels). */
export const ANGELIC_CHOIR_SEEDS: readonly AngelicChoirSeed[] = [
  {
    angelicChoirSphere: "First",
    emoji: "🪽",
    latinName: "Seraphini",
    name: "Seraphim",
    note: "The highest choir, six-winged beings who burn with love and sing praise around God's throne.",
    rank: 9,
  },
  {
    angelicChoirSphere: "First",
    emoji: "👼",
    latinName: "Cherubini",
    name: "Cherubim",
    note: "The second choir, winged guardians of sacred places, tied to knowledge and the guarding of Eden.",
    rank: 8,
  },
  {
    angelicChoirSphere: "First",
    emoji: "🛞",
    latinName: "Throni",
    name: "Ophanim (Thrones)",
    note: "The choir of wheels who carry God's throne, named for the wheels in Ezekiel's vision.",
    rank: 7,
    slug: "ophanim",
  },
  {
    angelicChoirSphere: "Second",
    emoji: "🏰",
    latinName: "Dominationes",
    name: "Dominions",
    note: "The choir that governs the duties of the lower angels and passes on divine authority.",
    rank: 6,
  },
  {
    angelicChoirSphere: "Second",
    emoji: "✨",
    latinName: "Virtutes",
    name: "Virtues",
    note: "The choir that bestows grace and courage and is traditionally linked with miracles.",
    rank: 5,
  },
  {
    angelicChoirSphere: "Second",
    emoji: "🪖",
    latinName: "Potestates",
    name: "Authorities (Powers)",
    note: "The choir of warrior angels who guard the order of the cosmos against evil.",
    rank: 4,
    slug: "authorities",
  },
  {
    angelicChoirSphere: "Third",
    emoji: "🏙️",
    latinName: "Principatus",
    name: "Principals (Principalities)",
    note: "The choir that watches over nations, cities and rulers.",
    rank: 3,
    slug: "principals",
  },
  {
    angelicChoirSphere: "Third",
    emoji: "📯",
    latinName: "Archangeli",
    name: "Archangels",
    note: "The choir of chief messengers, such as Michael, Gabriel and Raphael, who carry the most important tidings.",
    rank: 2,
  },
  {
    angelicChoirSphere: "Third",
    emoji: "😇",
    latinName: "Angeli",
    name: "Angels",
    note: "The lowest and nearest choir, messengers and guardians of individual people.",
    rank: 1,
  },
];
