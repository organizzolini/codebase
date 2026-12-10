import {
  DICTIONARY_NOTE,
  EMPTY_DICTIONARY_LINE,
} from "./render-dictionary.constants";

import type {
  DictionaryEntry,
  DictionaryPart,
} from "./render-dictionary.types";

// 🌎 Public Functions

/** The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table, link or tag. */
export function escapeMarkdown(text: string): string {
  const line = text.replaceAll(/\s+/gu, " ").trim();

  return line
    .replaceAll(/[\\`*_[\]<>|~&]/gu, String.raw`\$&`)
    .replace(/^(#+|[-+])/u, String.raw`\$1`)
    .replace(/^(\d+)([.)])/u, String.raw`$1\$2`);
}

/** The dictionary: a title, a note, the entry count, then one section per entry in the order given. */
export function renderDictionary(entries: readonly DictionaryEntry[]): string {
  const header = [
    "# Sempientor dictionary",
    "",
    DICTIONARY_NOTE,
    "",
    `- Entries: ${entries.length}`,
    "",
  ];
  const body =
    entries.length === 0
      ? [EMPTY_DICTIONARY_LINE, ""]
      : entries.flatMap((entry) => renderEntry(entry));

  return [...header, ...body].join("\n");
}

/** One coinage's section: its word, its definition, and its derivation from parts. */
export function renderEntry({
  definition,
  form,
  parts,
}: DictionaryEntry): string[] {
  return [
    `## ${escapeMarkdown(form)}`,
    "",
    escapeMarkdown(definition),
    "",
    ...(parts.length === 0
      ? []
      : ["Derivation:", "", ...parts.map((part) => renderPart(part)), ""]),
  ];
}

// 🔏 Private Functions

/** A morpheme as `form (kind): what describes it`, the description only if there is one. */
function renderPart({
  definition,
  form,
  glosses,
  kind,
}: DictionaryPart): string {
  const description =
    definition === null
      ? glosses
          .map((gloss) => escapeMarkdown(gloss.replace(/[.\s]+$/u, "")))
          .join("; ")
      : escapeMarkdown(definition);
  const sense = description === "" ? "" : `: ${description}`;

  return `- ${escapeMarkdown(form)} (${escapeMarkdown(kind)})${sense}`;
}
