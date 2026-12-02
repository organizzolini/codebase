import type { SubjectSeed } from "../../../subject/subject.types";

/** The 6 asteroids; Lilith and Chiron stay here. */
export const ASTROLOGY_ASTEROID_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "🎠",
    meaning: "Wounded healer, deep trauma, teaching through pain",
    name: "Chiron",
    order: 1,
    slug: "chiron",
    symbol: "⚷",
  },
  {
    emoji: "👺",
    meaning: "Dark feminine power, repressed sexuality, shadow self",
    name: "Lilith",
    order: 2,
    slug: "lilith",
    symbol: "⚸",
  },
  {
    emoji: "🌾",
    meaning: "Nurturing, motherhood, food, loss and renewal",
    name: "Ceres",
    order: 3,
    slug: "ceres",
    symbol: "⚳",
  },
  {
    emoji: "🎓",
    meaning: "Wisdom, strategy, creative intelligence, pattern recognition",
    name: "Pallas",
    order: 4,
    slug: "pallas",
    symbol: "⚴",
  },
  {
    emoji: "🐣",
    meaning: "Marriage, partnership, commitment, loyalty and jealousy",
    name: "Juno",
    order: 5,
    slug: "juno",
    symbol: "⚵",
  },
  {
    emoji: "🐦‍🔥",
    meaning: "Sacred devotion, focus, sexuality, inner flame",
    name: "Vesta",
    order: 6,
    slug: "vesta",
    symbol: "⚶",
  },
];
