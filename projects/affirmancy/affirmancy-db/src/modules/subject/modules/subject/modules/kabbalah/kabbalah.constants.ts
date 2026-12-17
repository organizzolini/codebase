import type { LookupSeed } from "../../../../subject.types";
import type { HebrewLetterClass } from "./modules/hebrew-letter-class/hebrew-letter-class.entities";

// 🔐 Private Constants

// 🔑 Public Constants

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
