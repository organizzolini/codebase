import {
  DICTIONARY_LICENSE_LINE,
  DICTIONARY_NOTE,
  EMPTY_DICTIONARY_LINE,
} from "./render-dictionary.constants";

import type { PartRow } from "../assay-candidates/modules/block-meaning/block-meaning.types";
import type {
  CoinageRow,
  DictionaryHeadword,
  DictionarySense,
} from "./render-dictionary.types";

// 🌎 Public Functions

/** The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table, link or tag. */
export function escapeMarkdown(text: string): string {
  const line = text.replaceAll(/\s+/gu, " ").trim();

  return line
    .replaceAll(/[\\`*_[\]<>|~&]/gu, String.raw`\$&`)
    .replaceAll("://", String.raw`:\//`)
    .replace(/^(#+|[-+>])/u, String.raw`\$1`)
    .replace(/^(\d+)([.)])/u, String.raw`$1\$2`);
}

/** The coinages as headwords in byte order, each with its distinct senses in byte order; coinages equal in definition and derivation count once. */
export function groupHeadwords(
  coinages: readonly CoinageRow[],
  rows: readonly PartRow[],
): DictionaryHeadword[] {
  const byForm = new Map<string, Map<string, DictionarySense>>();
  const partsOf = new Map<string, PartRow[]>();

  for (const row of rows) {
    partsOf.set(row.candidateId, [
      ...(partsOf.get(row.candidateId) ?? []),
      row,
    ]);
  }

  for (const { candidateId, definition, form } of coinages) {
    const parts = partsOf.get(candidateId) ?? [];
    const senses = byForm.get(form) ?? new Map<string, DictionarySense>();

    senses.set(senseKey(definition, parts), { definition, parts });
    byForm.set(form, senses);
  }

  return [...byForm.entries()]
    .toSorted(([a], [b]) => compareBytes(a, b))
    .map(([form, senses]) => ({
      form,
      senses: [...senses.entries()]
        .toSorted(([a], [b]) => compareBytes(a, b))
        .map(([, sense]) => sense),
    }));
}

/** The dictionary: a title, a note, the counts, then one section per headword in the order given. */
export function renderDictionary(
  headwords: readonly DictionaryHeadword[],
  coinages: number,
): string {
  const counts = [
    `- Headwords: ${headwords.length}`,
    ...(coinages === headwords.length ? [] : [`- Coinages: ${coinages}`]),
  ];
  const header = [
    "# Sempientor dictionary",
    "",
    DICTIONARY_NOTE,
    "",
    DICTIONARY_LICENSE_LINE,
    "",
    ...counts,
    "",
  ];
  const body =
    headwords.length === 0
      ? [EMPTY_DICTIONARY_LINE, ""]
      : headwords.flatMap((headword) => renderHeadword(headword));

  return [...header, ...body].join("\n");
}

/** One word's section: its heading, then each sense, numbered when there are several. */
export function renderHeadword({ form, senses }: DictionaryHeadword): string[] {
  return [
    `## ${escapeMarkdown(form)}`,
    "",
    ...senses.flatMap((sense, index) =>
      renderSense(sense, senses.length > 1 ? index + 1 : undefined),
    ),
  ];
}

// 🔏 Private Functions

/** Strings in byte order, so the result never follows a locale. */
function compareBytes(a: string, b: string): number {
  return Buffer.compare(Buffer.from(a), Buffer.from(b));
}

/** The derivation lines of a sense, one per part. */
function derivation(parts: readonly PartRow[]): string[] {
  return parts.map((part) => renderPart(part));
}

/** A morpheme as `form (kind): what describes it`, the description only if there is one. */
function renderPart({ definition, form, glosses, kind }: PartRow): string {
  const description =
    definition === null
      ? glosses
          .map((gloss) => escapeMarkdown(gloss.replace(/[.\s]+$/u, "")))
          .join("; ")
      : escapeMarkdown(definition);
  const sense = description === "" ? "" : `: ${description}`;

  return `- ${escapeMarkdown(form)} (${escapeMarkdown(kind)})${sense}`;
}

/** A definition, numbered when `number` is given, then its derivation. */
function renderSense(
  { definition, parts }: DictionarySense,
  number: number | undefined,
): string[] {
  const lead = number === undefined ? "" : `**${number}.** `;

  return [
    `${lead}${escapeMarkdown(definition)}`,
    "",
    ...(parts.length === 0
      ? []
      : ["Derivation:", "", ...derivation(parts), ""]),
  ];
}

/** What makes two coinages of one word the same sense: the definition and the derivation text. */
function senseKey(definition: string, parts: readonly PartRow[]): string {
  return [
    definition.replaceAll(/\s+/gu, " ").trim(),
    ...derivation(parts),
  ].join("\n");
}
