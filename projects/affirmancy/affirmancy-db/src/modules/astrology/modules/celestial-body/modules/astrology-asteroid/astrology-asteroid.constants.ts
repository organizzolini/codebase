import type { SubjectSeed } from "../../../../../subject/subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 6 asteroids; Lilith and Chiron stay here. */
export const ASTROLOGY_ASTEROID_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "🩹",
    name: "Chiron",
    note: "Chiron stands for wounded healer, deep trauma and teaching through pain.",
    rank: 1,
    symbol: "⚷",
  },
  {
    emoji: "🌑",
    name: "Lilith",
    note: "Lilith stands for dark feminine power, repressed sexuality and shadow self.",
    rank: 2,
    symbol: "⚸",
  },
  {
    emoji: "🍞",
    name: "Ceres",
    note: "Ceres stands for nurturing, motherhood, food, loss and renewal.",
    rank: 3,
    symbol: "⚳",
  },
  {
    emoji: "🎓",
    name: "Pallas",
    note: "Pallas stands for wisdom, strategy, creative intelligence and pattern recognition.",
    rank: 4,
    symbol: "⚴",
  },
  {
    emoji: "💒",
    name: "Juno",
    note: "Juno stands for marriage, partnership, commitment, loyalty and jealousy.",
    rank: 5,
    symbol: "⚵",
  },
  {
    emoji: "🐦‍🔥",
    name: "Vesta",
    note: "Vesta stands for sacred devotion, focus, sexuality and inner flame.",
    rank: 6,
    symbol: "⚶",
  },
];
