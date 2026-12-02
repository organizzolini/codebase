// ♟️ Constants

import type { SubjectCategorySeed } from "./subject.types";

/**
 * Every subject category: the 22 of the Python `subjects.py`, then the 7 new
 * ones. (The specification counts 21 and 28; the Python source holds 22.)
 */
export const SUBJECT_CATEGORY_SEEDS: readonly SubjectCategorySeed[] = [
  { name: "Tarot Card", slug: "tarot-card" },
  { name: "Lenormand", slug: "lenormand" },
  { name: "Astrology Sign", slug: "astrology-sign" },
  { name: "Astrology Planet", slug: "astrology-planet" },
  { name: "Astrology Node", slug: "astrology-node" },
  { name: "Astrology Asteroid", slug: "astrology-asteroid" },
  { name: "Astrology Aspect", slug: "astrology-aspect" },
  { name: "Astrology House", slug: "astrology-house" },
  { name: "Modality", slug: "modality" },
  { name: "Polarity", slug: "polarity" },
  { name: "Chakra", slug: "chakra" },
  { name: "Rune", slug: "rune" },
  { name: "Sephiroth", slug: "sephiroth" },
  { name: "Hebrew Letter", slug: "hebrew-letter" },
  { name: "Kabbalah World", slug: "kabbalah-world" },
  { name: "Solfeggio", slug: "solfeggio" },
  { name: "Weekday", slug: "weekday" },
  { name: "Element", slug: "element" },
  { name: "Color", slug: "color" },
  { name: "Gemstone", slug: "gemstone" },
  { name: "Metal", slug: "metal" },
  { name: "Number", slug: "number" },
  { name: "Body Region", slug: "body-region" },
  { name: "Hand Region", slug: "hand-region" },
  { name: "Hand Phalanx", slug: "hand-phalanx" },
  { name: "Palm Line", slug: "palm-line" },
  { name: "Sin", slug: "sin" },
  { name: "Virtue", slug: "virtue" },
  { name: "Angelic Choir", slug: "angelic-choir" },
];
