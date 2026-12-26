import { Injectable } from "@nestjs/common";

import { EscapeMarkdownService } from "../../../render-dictionary/modules/escape-markdown/escape-markdown.service";
import {
  MARKDOWN_SENSES_SHOWN,
  SEMANT_NOTES,
  SEMANT_READING_KEYS,
  SEMANT_RESULT_KEYS,
  SEMANT_SYNTHESIS_KEYS,
} from "../../semant.constants";

import type {
  SemantDictionaryEntry,
  SemantFormat,
  SemantReading,
  SemantResult,
  SemantVerdict,
} from "../../semant.types";
import type {
  AffixSense,
  MorphemeInSequence,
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

  constructor(private readonly escapeMarkdownService: EscapeMarkdownService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The dictionary's entries as numbered definitions. */
  private dictionaryLines(entries: readonly SemantDictionaryEntry[]): string[] {
    return [
      "",
      "## Dictionary",
      ...entries.flatMap((entry) => [
        "",
        `### ${this.escapeMarkdownService.escapeMarkdown(entry.partOfSpeech)} (etymology ${String(entry.etymologyNumber)})`,
        "",
        ...entry.senses.map(
          (sense, index) =>
            `${String(index + 1)}. ${this.escapeMarkdownService.escapeMarkdown(sense.gloss)}`,
        ),
      ]),
    ];
  }

  /** The inference of a reading, or why there is none. */
  private inferenceLines(reading: SemantReading): string[] {
    const { failure, synthesis } = reading;

    if (synthesis !== null) {
      return [
        "",
        "### Inferred definition",
        "",
        `- Part of speech: ${this.escapeMarkdownService.escapeMarkdown(synthesis.partOfSpeech)}`,
        `- Definition: ${this.escapeMarkdownService.escapeMarkdown(synthesis.primary)}`,
        ...(synthesis.alternatives.length === 0
          ? []
          : [
              `- Alternatives: ${synthesis.alternatives.map((alternative) => this.escapeMarkdownService.escapeMarkdown(alternative)).join("; ")}`,
            ]),
        `- Commentary: ${this.escapeMarkdownService.escapeMarkdown(synthesis.commentary)}`,
      ];
    }

    return failure === null
      ? []
      : [
          "",
          `Nothing was inferred for this reading: ${this.escapeMarkdownService.escapeMarkdown(failure)}${failure.endsWith(".") ? "" : "."}`,
        ];
  }

  /** The object's values under the keys given, in that order. */
  private inOrder<Item extends object>(
    item: Item,
    keys: readonly (keyof Item & string)[],
  ): Record<string, unknown> {
    return Object.fromEntries(keys.map((key) => [key, item[key]]));
  }

  /** The model's id with its implementation version in parentheses, when it has one. */
  private modelName(model: string, version: null | string): string {
    return version === null
      ? this.escapeMarkdownService.escapeMarkdown(model)
      : `${this.escapeMarkdownService.escapeMarkdown(model)} (${this.escapeMarkdownService.escapeMarkdown(version)})`;
  }

  /** A morpheme with the senses it carries, at most the shown few. */
  private morphemeLines(morpheme: MorphemeInSequence): string[] {
    const shown = morpheme.senses.slice(0, MARKDOWN_SENSES_SHOWN);
    const hidden = morpheme.senses.length - shown.length;

    return [
      `- **${this.escapeMarkdownService.escapeMarkdown(morpheme.form)}** (${morpheme.kind})`,
      ...(shown.length === 0 ? ["  - no sense known"] : []),
      ...shown.map((sense) => `  - ${this.senseLine(sense)}`),
      ...(hidden > 0 ? [`  - and ${String(hidden)} more senses`] : []),
    ];
  }

  /** The same result with its keys, and each reading's and inference's, in the documented order. */
  private orderedResult(result: SemantResult): Record<string, unknown> {
    return this.inOrder(
      {
        ...result,
        readings: result.readings.map((reading) =>
          this.inOrder(
            {
              ...reading,
              synthesis:
                reading.synthesis === null
                  ? null
                  : this.inOrder(reading.synthesis, SEMANT_SYNTHESIS_KEYS),
            },
            SEMANT_READING_KEYS,
          ),
        ),
      },
      SEMANT_RESULT_KEYS,
    );
  }

  /** One reading: its morphemes with their senses, then its inference. */
  private readingLines(reading: SemantReading): string[] {
    const parts = reading.morphemes
      .map(({ form }) => this.escapeMarkdownService.escapeMarkdown(form))
      .join(" + ");

    return [
      "",
      `## Reading ${String(reading.sequence)}: ${parts}`,
      "",
      reading.stated
        ? "Stated by an etymology of the word."
        : "Segmented from known affixes.",
      "",
      "### Morphemes",
      "",
      ...reading.morphemes.flatMap((morpheme) => this.morphemeLines(morpheme)),
      ...this.inferenceLines(reading),
    ];
  }

  /** What the word means, with its dictionary entries, if they are the answer, and each explored reading. */
  private renderMarkdown(result: SemantResult): string {
    const found = `${String(result.readings.length)} of ${String(result.sequencesFound)} found`;
    const lines = [
      `# ${this.escapeMarkdownService.escapeMarkdown(result.word)}`,
      "",
      `- Source: ${this.sourceLine(result)}`,
      `- In the dictionary: ${result.attested ? "yes" : "no"}`,
      `- Readings explored: ${found}${result.truncated ? ", the limit left some out" : ""}`,
      ...(result.model === null
        ? []
        : [
            `- Model: ${this.modelName(result.model, result.version)}, ${String(result.requests)} request`,
          ]),
      ...(result.note === null
        ? []
        : [
            `- Note: ${this.escapeMarkdownService.escapeMarkdown(result.note)}`,
          ]),
      ...(result.dictionary === null
        ? []
        : this.dictionaryLines(result.dictionary)),
      ...result.readings.flatMap((reading) => this.readingLines(reading)),
      ...(result.source === "none" && result.note === null
        ? [
            "",
            "No reading of the word as morphemes the lexicon knows was found, so no definition can be inferred.",
            ...(result.attested
              ? [
                  "The word is in the dictionary; ask for its dictionary definitions.",
                ]
              : []),
          ]
        : []),
    ];

    return lines.join("\n");
  }

  /** The sense of a morpheme as one list item. */
  private senseLine(sense: AffixSense | WordSense): string {
    if (sense.source === "lexicon") {
      return `(${this.escapeMarkdownService.escapeMarkdown(sense.partOfSpeech)}) ${this.escapeMarkdownService.escapeMarkdown(sense.gloss)}`;
    }

    const uses = `${String(sense.members)} attested uses`;

    return sense.definition === null
      ? `no definition induced (${uses})`
      : `${this.escapeMarkdownService.escapeMarkdown(sense.definition)} (${uses})`;
  }

  /** The line saying where the answer comes from. */
  private sourceLine(result: SemantResult): string {
    if (result.source === "dictionary") return "dictionary definitions";
    if (result.source === "synthesis") return "inferred from the morphemes";

    return "none, the word cannot be morphemized";
  }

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

  /** The result as pretty JSON in one key order for every source, or as Markdown with every dynamic text escaped. */
  public renderSemant(result: SemantResult, format: SemantFormat): string {
    return format === "json"
      ? JSON.stringify(this.orderedResult(result), undefined, 2)
      : this.renderMarkdown(result);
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
