import { Injectable } from "@nestjs/common";

import {
  groupDictionary,
  isConfigurationFailure,
  selectReadings,
  toReadings,
  verdictsOf,
} from "./select-readings.utilities";

import type {
  SemantDictionaryEntry,
  SemantReading,
  SemantVerdict,
} from "../../semant.types";
import type {
  MorphemeSequence,
  MorphemizedWord,
  WordSense,
} from "../morphemize-word/morphemize-word.types";
import type { SynthesizedDefinitions } from "../synthesize-definitions/synthesize-definitions.types";

/**
 * Groups dictionary senses into entries, selects morpheme readings for a
 * request window, and attaches synthesizer verdicts to numbered readings.
 */
@Injectable()
export class SelectReadingsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Groups attested senses by etymology number and part of speech, preserving order. */
  groupDictionary(senses: readonly WordSense[]): SemantDictionaryEntry[] {
    return groupDictionary(senses);
  }

  /** Reports whether an error came from a missing `OPENROUTER_` configuration variable. */
  isConfigurationFailure(error: unknown): boolean {
    return isConfigurationFailure(error);
  }

  /** Selects the readings for the offset and limit slice, dropping whole-word readings when forced. */
  selectReadings(
    morphemized: MorphemizedWord,
    answeredByDictionary: boolean,
    slice: { limit: number; offset: number },
  ): { found: number; note: null | string; sequences: MorphemeSequence[] } {
    return selectReadings(morphemized, answeredByDictionary, slice);
  }

  /** Formats sequences as numbered readings with their synthesizer verdicts. */
  toReadings(
    sequences: readonly MorphemeSequence[],
    verdicts: readonly SemantVerdict[] = [],
    offset = 0,
  ): SemantReading[] {
    return toReadings(sequences, verdicts, offset);
  }

  /** Builds one verdict per sequence sent to the synthesizer by its 0-based index. */
  verdictsOf(
    definitions: SynthesizedDefinitions,
    size: number,
  ): SemantVerdict[] {
    return verdictsOf(definitions, size);
  }
}
