import type { ModalitySeed } from "../../astrology.types";

/** The 3 modalities, each with its alchemical element. */
export const MODALITY_SEEDS: readonly ModalitySeed[] = [
  {
    chemical: "Sulfur",
    emoji: "🔼",
    meaning: "Start of a new season, impulsive, dynamic, start, new",
    name: "Cardinal",
    rank: 1,
    symbol: "🜍",
  },
  {
    chemical: "Salt",
    emoji: "⏹️",
    meaning: "Carry the weight of a season, sturdy, capable, enduring, focused",
    name: "Fixed",
    rank: 2,
    symbol: "🜔",
  },
  {
    chemical: "Mercury",
    emoji: "⏺️",
    meaning: "Conclude the season, change, movement, flexible, adaptable",
    name: "Mutable",
    rank: 3,
    symbol: "☿",
  },
];
