import type { ModalitySeed } from "../../astrology.types";

/** The 3 modalities, each with its alchemical element. */
export const MODALITY_SEEDS: readonly ModalitySeed[] = [
  {
    chemical: "Sulfur",
    emoji: "🔼",
    meaning: "Start of a new season, impulsive, dynamic, start, new",
    name: "Cardinal",
    order: 1,
    slug: "cardinal",
    symbol: "🜍",
  },
  {
    chemical: "Salt",
    emoji: "⏹️",
    meaning: "Carry the weight of a season, sturdy, capable, enduring, focused",
    name: "Fixed",
    order: 2,
    slug: "fixed",
    symbol: "🜔",
  },
  {
    chemical: "Mercury",
    emoji: "⏺️",
    meaning: "Conclude the season, change, movement, flexible, adaptable",
    name: "Mutable",
    order: 3,
    slug: "mutable",
    symbol: "☿",
  },
];
