import type { ModalitySeed } from "../../astrology.types";

/** The 3 modalities, each with its alchemical element. */
export const MODALITY_SEEDS: readonly ModalitySeed[] = [
  {
    chemical: "Sulfur",
    emoji: "🔼",
    name: "Cardinal",
    note: "Start of a new season, impulsive, dynamic, start, new",
    rank: 1,
    symbol: "🜍",
  },
  {
    chemical: "Salt",
    emoji: "⏹️",
    name: "Fixed",
    note: "Carry the weight of a season, sturdy, capable, enduring, focused",
    rank: 2,
    symbol: "🜔",
  },
  {
    chemical: "Mercury",
    emoji: "⏺️",
    name: "Mutable",
    note: "Conclude the season, change, movement, flexible, adaptable",
    rank: 3,
    symbol: "☿",
  },
];
