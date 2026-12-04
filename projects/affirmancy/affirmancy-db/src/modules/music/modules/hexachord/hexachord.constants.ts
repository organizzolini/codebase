import type { HexachordSeed } from "../../music.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The three hexachords: Natural on C, Hard on G, Soft on F. */
export const HEXACHORD_SEEDS: readonly HexachordSeed[] = [
  {
    emoji: "🪺",
    name: "Natural Hexachord",
    note: "The hexachord that starts on C and uses only natural notes, called naturale in medieval theory.",
    rank: 1,
    startingLetter: "C",
    traditionalName: "naturale",
  },
  {
    emoji: "⛰️",
    name: "Hard Hexachord",
    note: "The hexachord that starts on G and takes B natural, called durum (hard) because of the square b.",
    rank: 2,
    startingLetter: "G",
    traditionalName: "durum",
  },
  {
    emoji: "🧶",
    name: "Soft Hexachord",
    note: "The hexachord that starts on F and takes B flat, called molle (soft) because of the round b.",
    rank: 3,
    startingLetter: "F",
    traditionalName: "molle",
  },
];
