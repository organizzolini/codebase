import { Injectable } from "@nestjs/common";

import { TITLE_CASE_MINOR_WORDS } from "./database-seeding.constants";

/** Formats seeded display names in Title Case across the affirmancy tables. */
@Injectable()
export class DatabaseSeedingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Capitalizes the first lower-case letter of each hyphen-joined part of a word. */
  private capitalizeWord(word: string): string {
    return word
      .split("-")
      .map((part) =>
        part.replace(
          /^([^\p{L}\p{N}]*)(\p{Ll})/u,
          (_match, prefix: string, letter: string) =>
            `${prefix}${letter.toUpperCase()}`,
        ),
      )
      .join("-");
  }

  // 🌎 Public Methods

  /** Puts a name in Title Case, minor words lower except first and last; acronyms, numerals and proper nouns stay as given. */
  public toTitleCase(name: string): string {
    const words = name.split(" ");
    const lastWordIndex = words.length - 1;

    return words
      .map((word, wordIndex) => {
        const isEdgeWord = wordIndex === 0 || wordIndex === lastWordIndex;

        return !isEdgeWord && TITLE_CASE_MINOR_WORDS.has(word.toLowerCase())
          ? word.toLowerCase()
          : this.capitalizeWord(word);
      })
      .join(" ");
  }
}
