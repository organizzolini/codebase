import { Injectable } from "@nestjs/common";

import {
  COMBINING_MARKS_PATTERN,
  DIPHTHONG_PATTERN,
} from "./literature-word-normalization.constants";

/** Normalizes words to the form the word cache is keyed by. */
@Injectable()
export class LiteratureWordNormalizationService {
  // 🏗 Dependency Injection

  public constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Spells a word so u/v, i/j and æ/œ variants agree: u for v, i for j, ae and oe for the ligatures. */
  public fold(word: string): string {
    return this.normalize(word)
      .replaceAll("æ", "ae")
      .replaceAll("œ", "oe")
      .replaceAll("v", "u")
      .replaceAll("j", "i");
  }

  /** Reads ae and oe as e, the way medieval spelling writes them; apply it to a folded word. */
  public foldDiphthongs(foldedWord: string): string {
    return foldedWord.replaceAll(DIPHTHONG_PATTERN, "e");
  }

  /** Strips diacritics, lowercases, and trims, so lookups ignore accents. */
  public normalize(value: string): string {
    return value
      .normalize("NFD")
      .replaceAll(COMBINING_MARKS_PATTERN, "")
      .toLowerCase()
      .trim();
  }
}
