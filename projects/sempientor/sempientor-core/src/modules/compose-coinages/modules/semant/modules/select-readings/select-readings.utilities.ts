import { escapeMarkdown } from "../../../render-dictionary/render-dictionary.utilities";
import {
  MARKDOWN_SENSES_SHOWN,
  SEMANT_READING_KEYS,
  SEMANT_RESULT_KEYS,
  SEMANT_SYNTHESIS_KEYS,
} from "../../semant.constants";

import type {
  SemantDictionaryEntry,
  SemantFormat,
  SemantReading,
  SemantResult,
} from "../../semant.types";
import type {
  AffixSense,
  MorphemeInSequence,
  WordSense,
} from "../morphemize-word/morphemize-word.types";

// 🌎 Public Functions

/** The result as pretty JSON in one key order for every source, or as Markdown with every dynamic text escaped. */
export function renderSemant(
  result: SemantResult,
  format: SemantFormat,
): string {
  return format === "json"
    ? JSON.stringify(orderedResult(result), undefined, 2)
    : renderMarkdown(result);
}

// 🔏 Private Functions

/** The dictionary's entries as numbered definitions. */
function dictionaryLines(entries: readonly SemantDictionaryEntry[]): string[] {
  return [
    "",
    "## Dictionary",
    ...entries.flatMap((entry) => [
      "",
      `### ${escapeMarkdown(entry.partOfSpeech)} (etymology ${String(entry.etymologyNumber)})`,
      "",
      ...entry.senses.map(
        (sense, index) =>
          `${String(index + 1)}. ${escapeMarkdown(sense.gloss)}`,
      ),
    ]),
  ];
}

/** The inference of a reading, or why there is none. */
function inferenceLines(reading: SemantReading): string[] {
  const { failure, synthesis } = reading;

  if (synthesis !== null) {
    return [
      "",
      "### Inferred definition",
      "",
      `- Part of speech: ${escapeMarkdown(synthesis.partOfSpeech)}`,
      `- Definition: ${escapeMarkdown(synthesis.primary)}`,
      ...(synthesis.alternatives.length === 0
        ? []
        : [
            `- Alternatives: ${synthesis.alternatives.map((alternative) => escapeMarkdown(alternative)).join("; ")}`,
          ]),
      `- Commentary: ${escapeMarkdown(synthesis.commentary)}`,
    ];
  }

  return failure === null
    ? []
    : [
        "",
        `Nothing was inferred for this reading: ${escapeMarkdown(failure)}${failure.endsWith(".") ? "" : "."}`,
      ];
}

/** The object's values under the keys given, in that order. */
function inOrder<Item extends object>(
  item: Item,
  keys: readonly (keyof Item & string)[],
): Record<string, unknown> {
  return Object.fromEntries(keys.map((key) => [key, item[key]]));
}

/** The model's id with its implementation version in parentheses, when it has one. */
function modelName(model: string, version: null | string): string {
  return version === null
    ? escapeMarkdown(model)
    : `${escapeMarkdown(model)} (${escapeMarkdown(version)})`;
}

/** A morpheme with the senses it carries, at most the shown few. */
function morphemeLines(morpheme: MorphemeInSequence): string[] {
  const shown = morpheme.senses.slice(0, MARKDOWN_SENSES_SHOWN);
  const hidden = morpheme.senses.length - shown.length;

  return [
    `- **${escapeMarkdown(morpheme.form)}** (${morpheme.kind})`,
    ...(shown.length === 0 ? ["  - no sense known"] : []),
    ...shown.map((sense) => `  - ${senseLine(sense)}`),
    ...(hidden > 0 ? [`  - and ${String(hidden)} more senses`] : []),
  ];
}

/** The same result with its keys, and each reading's and inference's, in the documented order. */
function orderedResult(result: SemantResult): Record<string, unknown> {
  return inOrder(
    {
      ...result,
      readings: result.readings.map((reading) =>
        inOrder(
          {
            ...reading,
            synthesis:
              reading.synthesis === null
                ? null
                : inOrder(reading.synthesis, SEMANT_SYNTHESIS_KEYS),
          },
          SEMANT_READING_KEYS,
        ),
      ),
    },
    SEMANT_RESULT_KEYS,
  );
}

/** One reading: its morphemes with their senses, then its inference. */
function readingLines(reading: SemantReading): string[] {
  const parts = reading.morphemes
    .map(({ form }) => escapeMarkdown(form))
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
    ...reading.morphemes.flatMap((morpheme) => morphemeLines(morpheme)),
    ...inferenceLines(reading),
  ];
}

/** What the word means, with its dictionary entries, if they are the answer, and each explored reading. */
function renderMarkdown(result: SemantResult): string {
  const found = `${String(result.readings.length)} of ${String(result.sequencesFound)} found`;
  const lines = [
    `# ${escapeMarkdown(result.word)}`,
    "",
    `- Source: ${sourceLine(result)}`,
    `- In the dictionary: ${result.attested ? "yes" : "no"}`,
    `- Readings explored: ${found}${result.truncated ? ", the limit left some out" : ""}`,
    ...(result.model === null
      ? []
      : [
          `- Model: ${modelName(result.model, result.version)}, ${String(result.requests)} request`,
        ]),
    ...(result.note === null ? [] : [`- Note: ${escapeMarkdown(result.note)}`]),
    ...(result.dictionary === null ? [] : dictionaryLines(result.dictionary)),
    ...result.readings.flatMap((reading) => readingLines(reading)),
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
function senseLine(sense: AffixSense | WordSense): string {
  if (sense.source === "lexicon") {
    return `(${escapeMarkdown(sense.partOfSpeech)}) ${escapeMarkdown(sense.gloss)}`;
  }

  const uses = `${String(sense.members)} attested uses`;

  return sense.definition === null
    ? `no definition induced (${uses})`
    : `${escapeMarkdown(sense.definition)} (${uses})`;
}

/** The line saying where the answer comes from. */
function sourceLine(result: SemantResult): string {
  if (result.source === "dictionary") return "dictionary definitions";
  if (result.source === "synthesis") return "inferred from the morphemes";

  return "none, the word cannot be morphemized";
}
