import { MAX_DEFINITION_LENGTH } from "../define-coinages/define-coinages.constants";

import {
  MAX_ALTERNATIVES,
  MAX_COMMENTARY_LENGTH,
  MAX_SENSE_LENGTH,
  MAX_SENSES_SHOWN,
  SYNTHESIS_FAILURE_REASONS,
  synthesisEntrySchema,
  SYNTHESIZE_INSTRUCTIONS,
} from "./synthesize-definitions.constants";

import type {
  AffixSense,
  MorphemeInSequence,
  MorphemeSequence,
  WordSense,
} from "../morphemize-word/morphemize-word.types";
import type { synthesisReplySchema } from "./synthesize-definitions.constants";
import type { CheckedSynthesis } from "./synthesize-definitions.types";
import type { z } from "zod";

// 🌎 Public Functions

/** One entry of a reply as a synthesis within the caps, or the reason it is not one. */
export function checkEntry(entry: unknown): CheckedSynthesis {
  const parsed = synthesisEntrySchema.safeParse(entry);

  if (!parsed.success) return { reason: SYNTHESIS_FAILURE_REASONS.invalid };

  const { alternatives, commentary, partOfSpeech, primary } = parsed.data;
  const one = oneLine(primary);
  const note = oneLine(commentary);
  const others = alternatives.map((alternative) => oneLine(alternative));
  const reason = problem(one, note, others);

  if (reason !== undefined) return { reason };

  // A repeat of the primary, or of another alternative, adds nothing.
  const distinct = [...new Set(others)].filter(
    (other) => other !== "" && other.toLowerCase() !== one.toLowerCase(),
  );

  return {
    synthesis: {
      alternatives: distinct.slice(0, MAX_ALTERNATIVES),
      commentary: note,
      partOfSpeech,
      primary: one,
    },
  };
}

/** The text cut to the sense cap, with an ellipsis when it was cut. */
export function clip(text: string): string {
  return text.length > MAX_SENSE_LENGTH
    ? `${text.slice(0, MAX_SENSE_LENGTH)}…`
    : text;
}

/** Each reading's first entry in the reply, by index; a reading it does not name stays undefined. */
export function interpretReply(
  output: z.output<typeof synthesisReplySchema>,
  size: number,
): unknown[] {
  const named = Array.from({ length: size }, (): unknown => undefined);

  for (const entry of output.sequences) {
    const index = numberOf(entry) - 1;

    if (index >= 0 && index < size && named[index] === undefined) {
      named[index] = entry;
    }
  }

  return named;
}

/** The text on one line with its whitespace collapsed, trimmed. */
export function oneLine(text: string): string {
  return text.replaceAll(/\s+/gu, " ").trim();
}

/** The text on one line with no angle brackets or quotes, so it cannot open or close a tag or attribute. */
export function plain(text: string): string {
  return oneLine(text.replaceAll(/[<>"]/gu, ""));
}

/** A reading's entry as a synthesis, or the reason it has none: no usable reply, no entry, or an entry that fails its checks. */
export function settle(
  named: readonly unknown[] | undefined,
  sequence: number,
): CheckedSynthesis {
  if (named === undefined)
    return { reason: SYNTHESIS_FAILURE_REASONS.badReply };

  const entry = named[sequence];

  return entry === undefined
    ? { reason: SYNTHESIS_FAILURE_REASONS.missing }
    : checkEntry(entry);
}

/** The request: the instructions, the word, then each reading in its own numbered tag. */
export function synthesisPrompt(
  word: string,
  sequences: readonly MorphemeSequence[],
): string {
  return [
    SYNTHESIZE_INSTRUCTIONS,
    `<word>${plain(word)}</word>`,
    ...sequences.map(
      (sequence, index) =>
        `<reading n="${index + 1}" source="${sequence.stated ? "stated by an etymology" : "spelled by peeling affixes"}">\n${sequence.morphemes
          .map((morpheme, place) => describeMorpheme(morpheme, place))
          .join("\n")}\n</reading>`,
    ),
  ].join("\n\n");
}

// 🔏 Private Functions

/** A morpheme with its form, kind and the senses shown, or the statement that none is known. */
function describeMorpheme(morpheme: MorphemeInSequence, index: number): string {
  const shown = morpheme.senses.slice(0, MAX_SENSES_SHOWN);
  const lines =
    shown.length === 0
      ? ["- no sense known"]
      : shown.map((sense) => `- ${describeSense(sense)}`);

  return `<morpheme n="${index + 1}" kind="${plain(morpheme.kind)}" form="${plain(morpheme.form)}">\n${lines.join("\n")}\n</morpheme>`;
}

/** One sense as a line: a dictionary gloss with its part of speech, or an induced definition. */
function describeSense(sense: AffixSense | WordSense): string {
  if (sense.source === "lexicon") {
    return `(${plain(sense.partOfSpeech)}) ${clip(plain(sense.gloss))}`;
  }

  return sense.definition === null
    ? `no definition induced (${sense.members} attested uses)`
    : `${clip(plain(sense.definition))} (${sense.members} attested uses)`;
}

/** The number an entry names, or 0 when it names none. */
function numberOf(entry: unknown): number {
  const parsed = synthesisEntrySchema.pick({ sequence: true }).safeParse(entry);

  return parsed.success ? parsed.data.sequence : 0;
}

/** Why the fields cannot be kept, or undefined when each is written, within its cap and free of angle brackets. */
function problem(
  primary: string,
  commentary: string,
  alternatives: readonly string[],
): string | undefined {
  const all = [primary, commentary, ...alternatives];

  if (all.some((field) => /[<>]/u.test(field)))
    return SYNTHESIS_FAILURE_REASONS.markup;

  if (primary === "" || commentary === "")
    return SYNTHESIS_FAILURE_REASONS.empty;

  const tooLong =
    commentary.length > MAX_COMMENTARY_LENGTH ||
    [primary, ...alternatives].some(
      (field) => field.length > MAX_DEFINITION_LENGTH,
    );

  return tooLong ? SYNTHESIS_FAILURE_REASONS.tooLong : undefined;
}
