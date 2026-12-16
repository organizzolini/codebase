import {
  INDUCTION_PROMPT_VERSION,
  MAX_GLOSS_LENGTH,
} from "./induce-definitions.constants";

import type { AffixEvidence } from "./induce-definitions.types";

// 🌎 Public Functions

/** The affix as a dictionary writes it: `un-`, `-er`, or the bare form. */
export function affixLabel(form: string, kind: string): string {
  switch (kind) {
    case "prefix": {
      return `${form}-`;
    }
    case "suffix": {
      return `-${form}`;
    }
    default: {
      return form;
    }
  }
}

/** The prompt that asks for one sense's definition; the same evidence gives the same text. */
export function definitionPrompt(evidence: AffixEvidence): string {
  const label = affixLabel(evidence.form, evidence.kind);
  const lines = evidence.words.map(
    ({ glosses, lemma, partOfSpeech }) =>
      `- ${lemma} (${partOfSpeech}): ${glosses.length > 0 ? glosses.join("; ") : "no gloss"}`,
  );

  return [
    `You are a lexicographer. Define one sense of the English ${evidence.kind} "${label}".`,
    'Say what the affix adds to a word, in the way a dictionary does, such as "one who does X" or "not X".',
    "Use at most twenty words. Do not repeat the affix, list examples or quote the words below.",
    "",
    `Words that bear this sense (${evidence.words.length} of ${evidence.totalWords}), with their dictionary glosses:`,
    ...lines,
  ].join("\n");
}

/** The version stored with a definition: the model's, then the prompt's. */
export function inducedVersion(generationVersion: string): string {
  return `${generationVersion}+${INDUCTION_PROMPT_VERSION}`;
}

/** Whether the request outlasted its time limit. */
export function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}

/** A gloss on one line, cut to `MAX_GLOSS_LENGTH` characters. */
export function shortenGloss(gloss: string): string {
  const line = gloss.replaceAll(/\s+/gu, " ").trim();

  return line.length > MAX_GLOSS_LENGTH
    ? `${line.slice(0, MAX_GLOSS_LENGTH - 1)}…`
    : line;
}

// 🔏 Private Functions
