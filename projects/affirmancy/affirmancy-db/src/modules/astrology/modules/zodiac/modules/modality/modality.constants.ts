import type { ModalitySeed } from "../../../../astrology.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 3 modalities, each with its alchemical element. */
export const MODALITY_SEEDS: readonly ModalitySeed[] = [
  {
    chemical: "Sulfur",
    emoji: "🏁",
    name: "Cardinal",
    note: "The modality of the start of a season, impulsive and dynamic, quick to begin new things.",
    rank: 1,
    symbol: "🜍",
  },
  {
    chemical: "Salt",
    emoji: "🔒",
    name: "Fixed",
    note: "The modality of the middle of a season, sturdy and capable, enduring and focused.",
    rank: 2,
    symbol: "🜔",
  },
  {
    chemical: "Mercury",
    emoji: "🔄",
    name: "Mutable",
    note: "The modality of the end of a season, flexible and adaptable, ready for change.",
    rank: 3,
    symbol: "☿",
  },
];
