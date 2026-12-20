import type { SubjectSeed } from "../../../../../../subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 4 Kabbalah worlds. */
export const KABBALAH_WORLD_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "🪔",
    name: "Atziluth (Emanation)",
    note: "The world of emanation, the highest of the four worlds, nearest the divine source.",
    rank: 1,
    slug: "atziluth",
  },
  {
    emoji: "🎨",
    name: "Briah (Creation)",
    note: "The world of creation, where the divine emanation first takes form.",
    rank: 2,
    slug: "briah",
  },
  {
    emoji: "🗿",
    name: "Yetzirah (Formation)",
    note: "The world of formation, where created things are shaped.",
    rank: 3,
    slug: "yetzirah",
  },
  {
    emoji: "🛠️",
    name: "Assiah (Action)",
    note: "The world of action, the lowest of the four worlds, the physical world.",
    rank: 4,
    slug: "assiah",
  },
];
