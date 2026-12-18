import { Injectable } from "@nestjs/common";

import { SEMANT_NOTES } from "../../semant.constants";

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

  /** The attested senses grouped by entry, in the order given; an entry is a part of speech and etymology number. */
  groupDictionary(senses: readonly WordSense[]): SemantDictionaryEntry[] {
    const entries: { entry: SemantDictionaryEntry; key: string }[] = [];

    for (const sense of senses) {
      const key = `${String(sense.etymologyNumber)}|${sense.partOfSpeech}`;
      const found = entries.find((candidate) => candidate.key === key);
      const shown = {
        examples: sense.examples,
        gloss: sense.gloss,
        position: sense.position,
      };

      if (found === undefined) {
        entries.push({
          entry: {
            etymologyNumber: sense.etymologyNumber,
            partOfSpeech: sense.partOfSpeech,
            senses: [shown],
          },
          key,
        });
      } else {
        found.entry.senses.push(shown);
      }
    }

    return entries.map(({ entry }) => entry);
  }

  /** Whether a reading is a single root, which for a word of the lexicon is the word itself. */
  isWholeWord(sequence: MorphemeSequence): boolean {
    return (
      sequence.morphemes.length === 1 && sequence.morphemes[0]?.kind === "root"
    );
  }

  /** The readings to answer with, after skipping `offset` and limited, without an attested word's own unless the dictionary answers; says if it was dropped. */
  selectReadings(
    morphemized: MorphemizedWord,
    answeredByDictionary: boolean,
    { limit, offset }: { limit: number; offset: number },
  ): { found: number; note: null | string; sequences: MorphemeSequence[] } {
    const forced = morphemized.attested && !answeredByDictionary;
    const usable = forced
      ? morphemized.sequences.filter((sequence) => !this.isWholeWord(sequence))
      : morphemized.sequences;
    const dropped = morphemized.sequences.length - usable.length;

    return {
      found: morphemized.sequencesFound - dropped,
      note: dropped > 0 ? SEMANT_NOTES.dropped : null,
      sequences: usable.slice(offset, offset + limit),
    };
  }

  /** The sequences as readings numbered from `offset` + 1, each with the verdict at its index; a sequence with no verdict was not sought. */
  toReadings(
    sequences: readonly MorphemeSequence[],
    verdicts: readonly SemantVerdict[] = [],
    offset = 0,
  ): SemantReading[] {
    return sequences.map(({ affixUsage, morphemes, stated }, index) => ({
      affixUsage,
      failure: verdicts[index]?.failure ?? null,
      morphemes,
      sequence: offset + index + 1,
      stated,
      synthesis: verdicts[index]?.synthesis ?? null,
    }));
  }

  /** One verdict per sequence given to the synthesizer, by its 0-based index; an index outside them is ignored. */
  verdictsOf(
    definitions: SynthesizedDefinitions,
    size: number,
  ): SemantVerdict[] {
    const verdicts: SemantVerdict[] = Array.from({ length: size }, () => ({
      failure: "The synthesizer returned nothing for the reading",
      synthesis: null,
    }));

    for (const { sequence, ...synthesis } of definitions.synthesized) {
      if (sequence >= 0 && sequence < size) {
        verdicts[sequence] = { failure: null, synthesis };
      }
    }

    for (const { reason, sequence } of definitions.failed) {
      if (sequence >= 0 && sequence < size) {
        verdicts[sequence] = { failure: reason, synthesis: null };
      }
    }

    return verdicts;
  }
}
