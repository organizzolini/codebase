import type { SubjectSeed } from "../../../../../subject/subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The two nodes; `subjects.py` defines them outside its `SUBJECTS` list. */
export const ASTROLOGY_NODE_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "🐲",
    name: "North Node",
    note: "The point where the Moon's orbit crosses the ecliptic heading north, read in astrology as the direction of growth.",
    rank: 1,
    slug: "north-node",
    symbol: "☊",
  },
  {
    emoji: "🐉",
    name: "South Node",
    note: "The point opposite the North Node, where the Moon crosses the ecliptic heading south, read as past habits and the familiar.",
    rank: 2,
    slug: "south-node",
    symbol: "☋",
  },
];
