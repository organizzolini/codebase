import { Injectable } from "@nestjs/common";
import { MoreThanOrEqual } from "typeorm";

import { GraphRunsService } from "@codebase/inference";
import {
  DataSource,
  Pronunciation,
  pronunciationSource,
  Sense,
  Word,
} from "@codebase/sempientor-db";

import {
  EMPTY_SUMMARY,
  LEXICON_LANGUAGE,
  lexiconEntrySchema,
} from "./ingestion.constants";

import type {
  IngestionOptions,
  IngestionSummary,
  LexiconEntry,
  LexiconPronunciation,
  LexiconSense,
  LexiconWord,
  ParsedLine,
} from "./ingestion.types";
import type { EntityManager } from "typeorm";

/**
 * Reads a lexicon file of Wiktionary-derived entries into words, senses and
 * pronunciations, a batch per graph checkpoint so it resumes by byte offset.
 * Words upsert on language, lemma, part of speech and etymology number; when
 * two entries share that key the later one wins.
 */
@Injectable()
export class IngestionService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The two runs' counts added; the resume point stays the first's. */
  private addSummaries(
    first: IngestionSummary,
    second: IngestionSummary,
  ): IngestionSummary {
    return {
      entriesRead: first.entriesRead + second.entriesRead,
      linesRead: first.linesRead + second.linesRead,
      malformed: first.malformed + second.malformed,
      otherLanguage: first.otherLanguage + second.otherLanguage,
      pronunciationsWritten:
        first.pronunciationsWritten + second.pronunciationsWritten,
      resumedFrom: first.resumedFrom,
      sensesWritten: first.sensesWritten + second.sensesWritten,
      wordsWritten: first.wordsWritten + second.wordsWritten,
    };
  }

  /** Writes one batch, then returns what it wrote. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<IngestionSummary> {
    const parsed = lines.map((line) => this.parseLexiconLine(line));
    const words = parsed.flatMap((line) =>
      line.kind === "word" ? [line.word] : [],
    );
    const count = (kind: string): number =>
      parsed.filter((line) => line.kind === kind).length;

    for (const word of words) {
      await this.writeWord(manager, word);
    }

    return {
      ...EMPTY_SUMMARY,
      entriesRead: words.length,
      linesRead: lines.length,
      malformed: count("malformed"),
      otherLanguage: count("other-language"),
      pronunciationsWritten: this.sum(
        words.map((word) => word.pronunciations.length),
      ),
      sensesWritten: this.sum(words.map((word) => word.senses.length)),
      wordsWritten: words.length,
    };
  }

  /** The entry as the word it writes. */
  private mapEntry(entry: LexiconEntry): LexiconWord {
    const etymology = entry.etymology_text?.trim() ?? "";

    return {
      etymology: etymology === "" ? null : etymology,
      etymologyNumber: entry.etymology_number ?? 0,
      hyphenation: entry.hyphenations?.[0]?.parts ?? null,
      language: entry.lang_code,
      lemma: entry.word,
      partOfSpeech: entry.pos,
      pronunciations: this.mapPronunciations(entry),
      senses: this.mapSenses(entry),
    };
  }

  /** Each distinct transcription, named by the accent tags the lexicon gives it. */
  private mapPronunciations(entry: LexiconEntry): LexiconPronunciation[] {
    const distinct = new Map<string, LexiconPronunciation>();

    for (const { ipa, tags = [] } of entry.sounds ?? []) {
      if (ipa !== undefined && ipa !== "") {
        const accent = tags.join(", ");

        distinct.set(`${accent}\u0000${ipa}`, { accent, ipa });
      }
    }

    return [...distinct.values()];
  }

  /** The sense, with the lexicon's nested glosses joined parent first. */
  private mapSenses(entry: LexiconEntry): LexiconSense[] {
    return entry.senses.flatMap(({ examples = [], glosses = [] }) =>
      glosses.length === 0
        ? []
        : [
            {
              examples: examples.flatMap(({ text }) =>
                text === undefined || text === "" ? [] : [text],
              ),
              gloss: glosses.join(": "),
            },
          ],
    );
  }

  /** The validated entry, or undefined when the line is not JSON or not an entry. */
  private readEntry(line: string): LexiconEntry | undefined {
    try {
      const parsed = lexiconEntrySchema.safeParse(JSON.parse(line));

      return parsed.success ? parsed.data : undefined;
    } catch {
      return undefined;
    }
  }

  /** The total of `numbers`. */
  private sum(numbers: number[]): number {
    return numbers.reduce((total, number) => total + number, 0);
  }

  /** Upserts the entry's lexicon pronunciations and deletes the ones it no longer has. */
  private async writePronunciations(
    manager: EntityManager,
    wordId: string,
    pronunciations: LexiconPronunciation[],
  ): Promise<void> {
    const source = pronunciationSource.lexicon;
    const keyOf = ({ accent, ipa }: LexiconPronunciation): string =>
      JSON.stringify([accent, ipa]);
    const kept = new Set(
      pronunciations.map((pronunciation) => keyOf(pronunciation)),
    );

    if (pronunciations.length > 0) {
      await manager.upsert(
        Pronunciation,
        pronunciations.map(({ accent, ipa }) => ({
          accent,
          ipa,
          source,
          wordId,
        })),
        ["wordId", "source", "accent", "ipa"],
      );
    }

    // Scoped to the lexicon, so a backfilled pronunciation survives.
    const existing = await manager.findBy(Pronunciation, { source, wordId });
    const stale = existing.filter((row) => !kept.has(keyOf(row)));

    if (stale.length > 0) {
      await manager.delete(
        Pronunciation,
        stale.map(({ id }) => id),
      );
    }
  }

  /** Upserts the entry's senses by position and deletes the positions it no longer has. */
  private async writeSenses(
    manager: EntityManager,
    wordId: string,
    word: LexiconWord,
  ): Promise<void> {
    if (word.senses.length > 0) {
      await manager.upsert(
        Sense,
        word.senses.map(({ examples, gloss }, position) => ({
          examples,
          gloss,
          position,
          wordId,
        })),
        ["wordId", "position"],
      );
    }

    await manager.delete(Sense, {
      position: MoreThanOrEqual(word.senses.length),
      wordId,
    });
  }

  /** Upserts one entry with its senses and pronunciations, pruning what it dropped. */
  private async writeWord(
    manager: EntityManager,
    word: LexiconWord,
  ): Promise<void> {
    const { identifiers } = await manager.upsert(
      Word,
      {
        etymology: word.etymology,
        etymologyNumber: word.etymologyNumber,
        hyphenation: word.hyphenation,
        language: word.language,
        lemma: word.lemma,
        partOfSpeech: word.partOfSpeech,
      },
      ["language", "lemma", "partOfSpeech", "etymologyNumber"],
    );
    const wordId = identifiers[0]?.["id"] as string;

    await this.writeSenses(manager, wordId, word);
    await this.writePronunciations(manager, wordId, word.pronunciations);
  }

  // 🌎 Public Methods

  /**
   * Ingests a local snapshot after the lines already saved, skipping blank,
   * malformed and non-English lines. A changed file starts afresh.
   */
  async ingestFile(
    file: string,
    { batchSize }: IngestionOptions = {},
  ): Promise<IngestionSummary> {
    const { results, resumedFrom } = await this.graphRuns.runFile({
      batchSize,
      command: "ingest",
      commit: async (lines) =>
        this.dataSource.transaction(async (manager) =>
          this.commitBatch(lines, manager),
        ),
      file,
    });

    return results.reduce((total, batch) => this.addSummaries(total, batch), {
      ...EMPTY_SUMMARY,
      resumedFrom,
    });
  }

  /** Maps one stream line to its kind; invalid lines are `malformed`, never errors. */
  parseLexiconLine(line: string): ParsedLine {
    if (line.trim() === "") {
      return { kind: "blank" };
    }

    const entry = this.readEntry(line);

    if (entry === undefined) {
      return { kind: "malformed" };
    }

    if (entry.lang_code !== LEXICON_LANGUAGE) {
      return { kind: "other-language" };
    }

    return { kind: "word", word: this.mapEntry(entry) };
  }
}
