import { Injectable } from "@nestjs/common";

import {
  AFFRICATES,
  DROPPED_MARKS,
  SLOTS,
  SYLLABIC_MARKS,
  SYLLABLE_BREAKS,
  SYLLABLE_END,
  SYLLABLE_START,
  TRANSCRIPTION_CHARACTERS,
  VOWELS,
} from "../../learn-phonotactics.constants";

import type { Syllable, SyllableEvents } from "../../learn-phonotactics.types";

/**
 * Parses an IPA transcription into syllables and their phonotactic events.
 */
@Injectable()
export class TranscriptionsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a segment is a vowel, or a consonant marked syllabic. */
  private isNucleus(value: string): boolean {
    return VOWELS.has(value.charAt(0)) || SYLLABIC_MARKS.test(value);
  }

  /** Splits one syllable's text into segments: a letter with its marks, an affricate as one. */
  private splitSegments(chunk: string): string[] {
    const segments: string[] = [];

    for (const grapheme of chunk.match(/\P{M}\p{M}*/gu) ?? []) {
      const last = segments.at(-1);

      if (
        last !== undefined &&
        (/^\p{Lm}/u.test(grapheme) || AFFRICATES[grapheme] === last)
      ) {
        segments[segments.length - 1] = `${last}${grapheme}`;
      } else {
        segments.push(grapheme);
      }
    }

    return segments;
  }

  /** Splits segments around one run of nucleus segments, undefined unless there is exactly one. */
  private toSyllable(segments: readonly string[]): Syllable | undefined {
    const first = segments.findIndex((value) => this.isNucleus(value));
    const last = segments.findLastIndex((value) => this.isNucleus(value));
    const nucleus = segments.slice(first, last + 1);

    if (first === -1 || !nucleus.every((value) => this.isNucleus(value))) {
      return undefined;
    }

    return {
      coda: segments.slice(last + 1),
      nucleus,
      onset: segments.slice(0, first),
    };
  }

  // 🌎 Public Methods

  /** Orders segments and forms by code unit, so row order never depends on the locale. */
  public compareText(a: string, b: string): number {
    if (a === b) {
      return 0;
    }

    return a < b ? -1 : 1;
  }

  /** Splits a phonemic transcription into syllables, or undefined when its structure is not clean. */
  public parseTranscription(ipa: string): Syllable[] | undefined {
    const body = /^\/([^/]+)\/$/u.exec(ipa)?.[1];
    const text = body
      ?.normalize("NFD")
      .replaceAll(DROPPED_MARKS, "")
      .replaceAll("g", "ɡ");

    if (text === undefined || !TRANSCRIPTION_CHARACTERS.test(text)) {
      return undefined;
    }

    const syllables: Syllable[] = [];

    for (const chunk of text.split(SYLLABLE_BREAKS).filter(Boolean)) {
      const syllable = this.toSyllable(this.splitSegments(chunk));

      if (syllable === undefined) {
        return undefined;
      }

      syllables.push(syllable);
    }

    return syllables.length === 0 ? undefined : syllables;
  }

  /** One syllable's positioned segments and its adjacent pairs, edge markers included. */
  public syllableEvents(syllable: Syllable): SyllableEvents {
    const positioned = SLOTS.flatMap((slot) =>
      syllable[slot].map((segment, slotIndex) => ({
        segment,
        slot,
        slotIndex,
      })),
    );
    const pairs: [string, string][] = [];
    let preceding = SYLLABLE_START;

    for (const following of [
      ...syllable.onset,
      ...syllable.nucleus,
      ...syllable.coda,
      SYLLABLE_END,
    ]) {
      pairs.push([preceding, following]);
      preceding = following;
    }

    return { pairs, segments: positioned };
  }
}
