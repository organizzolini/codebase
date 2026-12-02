// ♟️ Constants

import type { LookupSeed } from "../subject/subject.types";
import type { HebrewLetterClass } from "./modules/hebrew-letter-class/hebrew-letter-class.entity";

/** The three classes of Hebrew letter. */
export const HEBREW_LETTER_CLASS_SEEDS: readonly LookupSeed<HebrewLetterClass>[] =
  [
    {
      columns: { governs: "element" },
      emoji: "🤱",
      name: "Mother",
    },
    {
      columns: { governs: "planet" },
      emoji: "🙌",
      name: "Double",
    },
    {
      columns: { governs: "sign" },
      emoji: "✏️",
      name: "Simple",
    },
  ];

/** The three aettir of the Elder Futhark. */
export const RUNE_AETT_SEEDS: readonly LookupSeed[] = [
  {
    name: "First: Creation (Frey and Freja)",
  },
  {
    name: "Second: Transformation (Heimdall and Mordgrud)",
  },
  {
    name: "Third: Divinity (Tyr and Zisa)",
  },
];
