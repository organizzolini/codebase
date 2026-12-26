import { ARABIC_LETTERS_AIN_TO_LAM } from "./arabic-letters-ain-to-lam.constants";
import { ARABIC_LETTERS_MEEM_TO_YEH } from "./arabic-letters-meem-to-yeh.constants";
import { LATIN_LETTERS } from "./latin-letters.constants";
import {
  GREEK_LETTERS,
  HANGUL_LETTERS,
  HANZI_LETTERS,
  HEBREW_LETTERS,
  KATAKANA_LETTERS,
} from "./other-letters.constants";

import type {
  LetterFacts,
  LetterOrientationName,
  LetterScript,
} from "../../letter.types";

// 🔐 Private Constants

/** Adds each letter's script, and the key of each orientation. */
const inScript = <
  const Letter extends LetterFacts,
  const Script extends LetterScript,
>(
  script: Script,
  letters: readonly Letter[],
): readonly (LetterFacts & {
  readonly key: (
    name: LetterOrientationName,
  ) => `${Letter["prefix"]}${LetterOrientationName}${Script}Count`;
  readonly script: Script;
})[] =>
  letters.map((letter) => ({
    ...letter,
    key: (name: LetterOrientationName) =>
      `${letter.prefix}${name}${script}Count` as const,
    script,
  }));

// 🔑 Public Constants

// A letter drawn like one listed, or differing from it only by dots, hamza, or
// madda, is an alias of that entry: the isolated Arabic alef is one of the Latin I,
// heh of the Latin O, and meem of the Greek rho.

/** Every letter counted. A new skeleton needs only its table entry. */
export const LETTERS = [
  ...inScript("Arabic", ARABIC_LETTERS_AIN_TO_LAM),
  ...inScript("Arabic", ARABIC_LETTERS_MEEM_TO_YEH),
  ...inScript("Greek", GREEK_LETTERS),
  ...inScript("Hangul", HANGUL_LETTERS),
  ...inScript("Hanzi", HANZI_LETTERS),
  ...inScript("Hebrew", HEBREW_LETTERS),
  ...inScript("Katakana", KATAKANA_LETTERS),
  ...inScript("Latin", LATIN_LETTERS),
] as const;
