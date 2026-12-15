import {
  DEFINE_INSTRUCTIONS,
  definitionEntrySchema,
  ECHO_WORDS,
  FAILURE_REASONS,
  MAX_DEFINITION_LENGTH,
} from "./define-coinages.constants";

import type { definitionsSchema } from "./define-coinages.constants";
import type { CheckedDefinition, Described } from "./define-coinages.types";
import type { z } from "zod";

// 🌎 Public Functions

/** A reply's text as one trimmed line, or the reason it cannot be a definition. */
export function checkDefinition(text: string): CheckedDefinition {
  const definition = oneLine(text);

  if (definition === "") return { reason: FAILURE_REASONS.empty };

  if (definition.length > MAX_DEFINITION_LENGTH) {
    return { reason: FAILURE_REASONS.tooLong };
  }

  if (/[<>]/u.test(definition)) return { reason: FAILURE_REASONS.markup };

  if (echoesInstructions(definition)) return { reason: FAILURE_REASONS.echo };

  return { definition };
}

/** The request for one group: the instructions, then each candidate in its own numbered tag. */
export function definitionPrompt(group: readonly Described[]): string {
  return [
    DEFINE_INSTRUCTIONS,
    ...group.map(
      ({ description, form }, index) =>
        `<candidate n="${index + 1}">\n${plain(form)}\nParts: ${plain(description)}\n</candidate>`,
    ),
  ].join("\n\n");
}

/** Whether the text repeats a stretch of the instructions, or is one. */
export function echoesInstructions(text: string): boolean {
  const spoken = words(text).join(" ");

  return instructionSentences().some(
    (sentence) =>
      spoken.includes(sentence) ||
      (words(spoken).length >= ECHO_WORDS && sentence.includes(spoken)),
  );
}

/** Each position's first definition in the reply; a position it does not name stays undefined. */
export function interpretReply(
  output: z.output<typeof definitionsSchema>,
  size: number,
): (string | undefined)[] {
  const named = Array.from(
    { length: size },
    (): string | undefined => undefined,
  );

  for (const entry of output.definitions) {
    const parsed = definitionEntrySchema.safeParse(entry);
    // An entry that does not fit names position -1, which no group has.
    const { candidate, definition } = parsed.success
      ? parsed.data
      : { candidate: 0, definition: "" };
    const index = candidate - 1;

    if (index >= 0 && index < size && named[index] === undefined) {
      named[index] = definition;
    }
  }

  return named;
}

// 🔏 Private Functions

/** The sentences of the instructions as lower-case words, those long enough to be recognised. */
function instructionSentences(): string[] {
  return DEFINE_INSTRUCTIONS.split(/[.\n]/u)
    .map((sentence) => words(sentence).join(" "))
    .filter((sentence) => words(sentence).length >= ECHO_WORDS);
}

/** The text on one line with its whitespace collapsed, trimmed. */
function oneLine(text: string): string {
  return text.replaceAll(/\s+/gu, " ").trim();
}

/** The text on one line with no angle brackets, so it cannot open or close a tag. */
function plain(text: string): string {
  return oneLine(text.replaceAll(/[<>]/gu, ""));
}

/** The lower-case words of a text, without punctuation. */
function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}']+/u)
    .filter((word) => word !== "");
}
