import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  DESCRIPTION_PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "../../compose-coinages.constants";

import { EscapeMarkdownService } from "./modules/escape-markdown/escape-markdown.service";
import {
  COINAGES_SQL,
  DICTIONARY_LICENSE_LINE,
  DICTIONARY_NOTE,
  EMPTY_DICTIONARY_LINE,
} from "./render-dictionary.constants";

import type { PartRow } from "../../compose-coinages.types";
import type {
  CoinageRow,
  DictionaryHeadword,
  DictionarySense,
  RenderedDictionary,
} from "./render-dictionary.types";

/**
 * Renders every recorded coinage as a Markdown dictionary, alphabetical by
 * word, each with its definitions and the parts that compose it. It only reads
 * and writes no time or id, so the same coinages render the same text.
 */
@Injectable()
export class RenderDictionaryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly escapeMarkdownService: EscapeMarkdownService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Strings in byte order, so the result never follows a locale. */
  private compareBytes(a: string, b: string): number {
    return Buffer.compare(Buffer.from(a), Buffer.from(b));
  }

  /** The derivation lines of a sense, one per part. */
  private derivation(parts: readonly PartRow[]): string[] {
    return parts.map((part) => this.renderPart(part));
  }

  /** A morpheme as `form (kind): what describes it`, the description only if there is one. */
  private renderPart({ definition, form, glosses, kind }: PartRow): string {
    const description =
      definition === null
        ? glosses
            .map((gloss) =>
              this.escapeMarkdownService.escapeMarkdown(
                this.trimTrailing(gloss),
              ),
            )
            .join("; ")
        : this.escapeMarkdownService.escapeMarkdown(definition);
    const sense = description === "" ? "" : `: ${description}`;

    return `- ${this.escapeMarkdownService.escapeMarkdown(form)} (${this.escapeMarkdownService.escapeMarkdown(kind)})${sense}`;
  }

  /** A definition, numbered when `number` is given, then its derivation. */
  private renderSense(
    { definition, parts }: DictionarySense,
    number: number | undefined,
  ): string[] {
    const lead = number === undefined ? "" : `**${number}.** `;

    return [
      `${lead}${this.escapeMarkdownService.escapeMarkdown(definition)}`,
      "",
      ...(parts.length === 0
        ? []
        : ["Derivation:", "", ...this.derivation(parts), ""]),
    ];
  }

  /** What makes two coinages of one word the same sense: the definition and the derivation text. */
  private senseKey(definition: string, parts: readonly PartRow[]): string {
    return [
      definition.replaceAll(/\s+/gu, " ").trim(),
      ...this.derivation(parts),
    ].join("\n");
  }

  /** Strips trailing periods and whitespace in linear time. */
  private trimTrailing(value: string): string {
    let end = value.length;

    while (end > 0) {
      const character = value.charAt(end - 1);

      if (character !== "." && !/\s/u.test(character)) {
        break;
      }

      end -= 1;
    }

    return value.slice(0, end);
  }

  // 🌎 Public Methods

  /** The dictionary: a title, a note, the counts, then one section per headword in the order given. */
  dictionaryText(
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
        : headwords.flatMap((headword) => this.renderHeadword(headword));

    return [...header, ...body].join("\n");
  }

  /** The coinages as headwords in byte order, each with its distinct senses in byte order; coinages equal in definition and derivation count once. */
  groupHeadwords(
    coinages: readonly CoinageRow[],
    rows: readonly PartRow[],
  ): DictionaryHeadword[] {
    const byForm = new Map<string, Map<string, DictionarySense>>();
    const partsOf = new Map<string, PartRow[]>();

    for (const row of rows) {
      partsOf.set(row.coinageId, [...(partsOf.get(row.coinageId) ?? []), row]);
    }

    for (const { definition, form, readingId } of coinages) {
      const parts = partsOf.get(readingId) ?? [];
      const senses = byForm.get(form) ?? new Map<string, DictionarySense>();

      senses.set(this.senseKey(definition, parts), { definition, parts });
      byForm.set(form, senses);
    }

    return [...byForm.entries()]
      .toSorted(([a], [b]) => this.compareBytes(a, b))
      .map(([form, senses]) => ({
        form,
        senses: [...senses.entries()]
          .toSorted(([a], [b]) => this.compareBytes(a, b))
          .map(([, sense]) => sense),
      }));
  }

  /** The dictionary text and its counts; an empty dictionary says so. */
  async renderDictionary(): Promise<RenderedDictionary> {
    const coinages = await this.dataSource.query<CoinageRow[]>(COINAGES_SQL);
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      coinages.map(({ readingId }) => readingId),
      ROOT_GLOSS_LIMIT,
    ]);
    const headwords = this.groupHeadwords(coinages, rows);

    return {
      count: coinages.length,
      headwords: headwords.length,
      text: this.dictionaryText(headwords, coinages.length),
    };
  }

  /** One word's section: its heading, then each sense, numbered when there are several. */
  renderHeadword({ form, senses }: DictionaryHeadword): string[] {
    return [
      `## ${this.escapeMarkdownService.escapeMarkdown(form)}`,
      "",
      ...senses.flatMap((sense, index) =>
        this.renderSense(sense, senses.length > 1 ? index + 1 : undefined),
      ),
    ];
  }
}
