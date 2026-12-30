import { Inject, Injectable } from "@nestjs/common";

import { ecclesiasticalPhonemes } from "../../pronunciation.constants";
import { PronunciationPhonemesService } from "../pronunciation-phonemes/pronunciation-phonemes.service";

import type { PronunciationEcclesiasticalCharacterContext } from "../../pronunciation.types";

/**
 * Provides ecclesiastical pronunciation classification helpers.
 */
@Injectable()
export class PronunciationEcclesiasticalService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(PronunciationPhonemesService)
    private readonly phonemesService: PronunciationPhonemesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Classifies ecclesiastical h for pronunciation parsing.
   */
  private classifyEcclesiasticalH(args: {
    index: number;
    phonemes: (string | string[][])[];
    word: string[];
    wordString: string;
  }): void {
    const { index, phonemes, word, wordString } = args;
    if (
      (index - 2 >= 0 &&
        index + 1 < word.length &&
        wordString.slice(index - 2, index + 2) === "mihi") ||
      (index - 2 >= 0 &&
        index + 2 < word.length &&
        wordString.slice(index - 2, index + 3) === "nihil")
    ) {
      phonemes.push("k");
    }
  }

  /**
   * Classifies ecclesiastical i for pronunciation parsing.
   */
  private classifyEcclesiasticalI(args: {
    index: number;
    isVowel: (letter: string) => boolean;
    phonemes: (string | string[][])[];
    word: string[];
  }): void {
    const { index, isVowel, phonemes, word } = args;
    if (this.isEcclesiasticalVocalI(index, word, isVowel)) {
      phonemes.push("j");
    } else {
      phonemes.push(
        this.phonemesService.getStringPhoneme(ecclesiasticalPhonemes, "i"),
      );
    }
  }

  /**
   * Classifies ecclesiastical t for pronunciation parsing.
   */
  private classifyEcclesiasticalT(
    index: number,
    word: string[],
    phonemes: (string | string[][])[],
  ): void {
    if (word[index + 1] === "i") phonemes.push("ts");
    else phonemes.push("t");
  }

  /** Classifies c or g, which soften before front vowels and when doubled. */
  private classifyPalatalized(
    args: PronunciationEcclesiasticalCharacterContext,
    { front, hard, soft }: { front: RegExp; hard: string; soft: string },
  ): number {
    const { ch, index, phonemes, word } = args;
    const following = word.slice(index + 1).join("");
    const isDoubled = following.startsWith(ch);
    phonemes.push(isDoubled || front.test(following) ? soft : hard);
    return isDoubled ? index + 1 : index;
  }

  /** Classifies s or x, voiced between vowels and softened by a following ce or ci. */
  private classifySibilant(
    args: PronunciationEcclesiasticalCharacterContext,
    { plain, soft, voiced }: { plain: string; soft: string; voiced: string },
  ): number {
    const { index, isVowel, phonemes, word } = args;
    if (this.isBetweenVowels(index, word, isVowel)) {
      phonemes.push(voiced);
      return index;
    }
    if (/^c[ei]/.test(word.slice(index + 1).join(""))) {
      phonemes.push(soft);
      return index + 1;
    }
    phonemes.push(plain);
    return index;
  }

  /**
   * Checks whether between vowels in pronunciation parsing logic.
   */
  private isBetweenVowels(
    index: number,
    word: string[],
    isVowel: (letter: string) => boolean,
  ): boolean {
    return (
      index > 0 &&
      isVowel(word[index - 1] ?? "") &&
      isVowel(word[index + 1] ?? "")
    );
  }

  /**
   * Checks whether ecclesiastical vocal i in pronunciation parsing logic.
   */
  private isEcclesiasticalVocalI(
    index: number,
    word: string[],
    isVowel: (letter: string) => boolean,
  ): boolean {
    return (
      this.isInitialVocalI(index, word, isVowel) ||
      this.isInterVocalicI(index, word, isVowel)
    );
  }

  /**
   * Checks whether initial vocal i in pronunciation parsing logic.
   */
  private isInitialVocalI(
    index: number,
    word: string[],
    isVowel: (letter: string) => boolean,
  ): boolean {
    return (
      index === 0 && index + 1 < word.length && isVowel(word[index + 1] ?? "")
    );
  }

  /**
   * Checks whether inter vocalic i in pronunciation parsing logic.
   */
  private isInterVocalicI(
    index: number,
    word: string[],
    isVowel: (letter: string) => boolean,
  ): boolean {
    return (
      index - 1 > 0 &&
      index + 1 < word.length &&
      isVowel(word[index - 1] ?? "") &&
      isVowel(word[index + 1] ?? "")
    );
  }

  /**
   * Looks up multi character phoneme used by pronunciation parsing.
   */
  private lookupMultiCharacterPhoneme(args: {
    ch: string;
    index: number;
    phonemes: (string | string[][])[];
    word: string[];
  }): number {
    const { ch, index, phonemes, word } = args;
    const oneAheadKey = ch + (word[index + 1] ?? "");
    const oneCharacterPhoneme = ecclesiasticalPhonemes[oneAheadKey];

    if (index + 1 < word.length && oneCharacterPhoneme !== undefined) {
      phonemes.push(
        this.phonemesService.getStringPhoneme(
          ecclesiasticalPhonemes,
          oneAheadKey,
        ),
      );
      return index + 1;
    }

    phonemes.push(
      this.phonemesService.getStringPhoneme(ecclesiasticalPhonemes, ch),
    );
    return index;
  }

  // 🌎 Public Methods

  /**
   * Processes one ecclesiastical-character position and returns the next index.
   */
  processEcclesiasticalCharacter(
    args: PronunciationEcclesiasticalCharacterContext,
  ): number {
    const { ch, isVowel, phonemes, word, wordString } = args;
    const index = args.index;
    switch (ch) {
      case "c": {
        return this.classifyPalatalized(args, {
          front: /^(?:ae|oe|[eiyæ])/,
          hard: "k",
          soft: "ch",
        });
      }
      case "g": {
        return this.classifyPalatalized(args, {
          front: /^(?:ae|oe|[eiy])/,
          hard: "g",
          soft: "dg",
        });
      }
      case "h": {
        this.classifyEcclesiasticalH({ index, phonemes, word, wordString });
        break;
      }
      case "i": {
        this.classifyEcclesiasticalI({ index, isVowel, phonemes, word });
        break;
      }
      case "s": {
        const nextIndex = this.classifySibilant(args, {
          plain: "s",
          soft: "sh",
          voiced: "z",
        });
        return word[nextIndex + 1] === "s" ? nextIndex + 1 : nextIndex;
      }
      case "t": {
        this.classifyEcclesiasticalT(index, word, phonemes);
        break;
      }
      case "x": {
        return this.classifySibilant(args, {
          plain: "ks",
          soft: "ksh",
          voiced: "gz",
        });
      }
      default: {
        return this.lookupMultiCharacterPhoneme({ ch, index, phonemes, word });
      }
    }
    return index;
  }
}
