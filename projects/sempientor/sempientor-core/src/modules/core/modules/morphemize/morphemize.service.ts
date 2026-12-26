import { Injectable } from "@nestjs/common";
import { MoreThanOrEqual } from "typeorm";

import { GraphRunsService } from "@codebase/inference";
import {
  DataSource,
  Morpheme,
  Word,
  WordMorpheme,
} from "@codebase/sempientor-db";

import { ReadDecompositionsService } from "./modules/read-decompositions/read-decompositions.service";
import { EMPTY_MORPHEMIZE_SUMMARY } from "./morphemize.constants";

import type {
  Decomposition,
  MorphemizeOptions,
  MorphemizeSummary,
  MorphemizeWord,
  Piece,
  Reading,
  WordSplit,
} from "./morphemize.types";
import type { EntityManager } from "typeorm";

/**
 * Splits each ingested word into the morphemes its etymology templates state,
 * from a lexicon file, a batch per graph checkpoint so it resumes by byte
 * offset. A word the templates do not decompose keeps no stated split; a rerun
 * replaces splits and drops morphemes nothing uses.
 */
@Injectable()
export class MorphemizeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
    private readonly readDecompositionsService: ReadDecompositionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The two runs' counts added; the resume point stays the first's. */
  private addMorphemizeSummaries(
    first: MorphemizeSummary,
    second: MorphemizeSummary,
  ): MorphemizeSummary {
    return {
      decomposed: first.decomposed + second.decomposed,
      entriesRead: first.entriesRead + second.entriesRead,
      linesRead: first.linesRead + second.linesRead,
      malformed: first.malformed + second.malformed,
      otherLanguage: first.otherLanguage + second.otherLanguage,
      partsWritten: first.partsWritten + second.partsWritten,
      resumedFrom: first.resumedFrom,
      splitsWritten: first.splitsWritten + second.splitsWritten,
      unmatched: first.unmatched + second.unmatched,
      unmorphemized: first.unmorphemized + second.unmorphemized,
    };
  }

  /** Writes one batch, then returns what it did. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<MorphemizeSummary> {
    const parsed = lines.map((line) =>
      this.readDecompositionsService.parseMorphemizeLine(line),
    );
    const words = parsed.flatMap((line) =>
      line.kind === "word" ? [line.word] : [],
    );
    const written = { decomposed: 0, parts: 0, readings: 0, unmatched: 0 };

    for (const word of words) {
      const wordId = await this.findWordId(manager, word);

      if (wordId === undefined) {
        written.unmatched += 1;
      } else {
        const counts = await this.writeWord(manager, wordId, word);

        written.decomposed += word.decompositions.length > 0 ? 1 : 0;
        written.parts += counts.parts;
        written.readings += counts.readings;
      }
    }

    return {
      ...EMPTY_MORPHEMIZE_SUMMARY,
      decomposed: written.decomposed,
      entriesRead: words.length,
      linesRead: lines.length,
      malformed: parsed.filter((line) => line.kind === "malformed").length,
      otherLanguage: parsed.filter((line) => line.kind === "other-language")
        .length,
      partsWritten: written.parts,
      splitsWritten: written.readings,
      unmatched: written.unmatched,
      unmorphemized: words.length - written.unmatched - written.decomposed,
    };
  }

  /** The id of the ingested word row for the entry's natural key, if there is one. */
  private async findWordId(
    manager: EntityManager,
    { etymologyNumber, language, lemma, partOfSpeech }: MorphemizeWord,
  ): Promise<string | undefined> {
    const row = await manager.findOneBy(Word, {
      etymologyNumber,
      language,
      lemma,
      partOfSpeech,
    });

    return row?.id;
  }

  /** The id of the word a root spells: the same lemma, first by part of speech and etymology. */
  private async lemmaWordId(
    manager: EntityManager,
    language: string,
    lemma: string,
  ): Promise<null | string> {
    const rows = await manager.query<{ id: string }[]>(
      `select id from words where language = $1 and lemma = $2
       order by part_of_speech, etymology_number limit 1`,
      [language, lemma],
    );

    return rows[0]?.id ?? null;
  }

  /** The ids of the morphemes the word's stated splits use now, before a rewrite. */
  private async morphemeIdsOf(
    manager: EntityManager,
    wordId: string,
  ): Promise<string[]> {
    const parts = await manager.findBy(WordMorpheme, {
      inWiktionary: true,
      wordId,
    });

    return [...new Set(parts.map(({ morphemeId }) => morphemeId))];
  }

  /** Deletes those of `morphemeIds` no split, sense or coinage uses any more, such as an old kind of a reclassified form. */
  private async removeUnused(
    manager: EntityManager,
    morphemeIds: string[],
  ): Promise<void> {
    for (const morphemeId of morphemeIds) {
      const used = await manager.query<{ used: boolean }[]>(
        `select exists (select 1 from word_morphemes where morpheme_id = $1)
             or exists (select 1 from morpheme_senses where morpheme_id = $1)
             or exists (select 1 from coinage_parts where morpheme_id = $1) as used`,
        [morphemeId],
      );

      if (used[0]?.used !== true) {
        await manager.delete(Morpheme, { id: morphemeId });
      }
    }
  }

  /** The total of `numbers`. */
  private sum(numbers: number[]): number {
    return numbers.reduce((total, number) => total + number, 0);
  }

  /** Upserts a piece's morpheme form, linked to its word when it is a root, and returns its id. */
  private async upsertForm(
    manager: EntityManager,
    language: string,
    { form, kind }: Piece,
  ): Promise<string> {
    const wordId =
      kind === "prefix" || kind === "suffix"
        ? null
        : await this.lemmaWordId(manager, language, form);
    const { identifiers } = await manager.upsert(
      Morpheme,
      { form, inWiktionary: true, kind, language, wordId },
      ["language", "kind", "form"],
    );

    return identifiers[0]?.["id"] as string;
  }

  /** Upserts the decomposition's pieces and returns the morpheme each fills, in word order. */
  private async writePieces(
    manager: EntityManager,
    language: string,
    decomposition: Decomposition,
  ): Promise<string[]> {
    const morphemeIds: string[] = [];

    for (const piece of decomposition) {
      morphemeIds.push(await this.upsertForm(manager, language, piece));
    }

    return morphemeIds;
  }

  /** Upserts one reading as its split of the word and returns its length. */
  private async writeReading(
    manager: EntityManager,
    { alternative, decomposition, language, wordId }: Reading,
  ): Promise<number> {
    await this.writeSplit(manager, {
      morphemeIds: await this.writePieces(manager, language, decomposition),
      split: alternative + 1,
      wordId,
    });

    return decomposition.length;
  }

  /** Replaces any discovered split at the number, then upserts the reading as that split and deletes the positions past its length. */
  private async writeSplit(
    manager: EntityManager,
    { morphemeIds, split, wordId }: WordSplit,
  ): Promise<void> {
    await manager.delete(WordMorpheme, { inWiktionary: false, split, wordId });
    await manager.upsert(
      WordMorpheme,
      morphemeIds.map((morphemeId, position) => ({
        inWiktionary: true,
        morphemeId,
        position,
        split,
        wordId,
      })),
      ["wordId", "split", "position"],
    );
    await manager.delete(WordMorpheme, {
      position: MoreThanOrEqual(morphemeIds.length),
      split,
      wordId,
    });
  }

  /** Writes the word's stated splits, and removes the ones it dropped. */
  private async writeWord(
    manager: EntityManager,
    wordId: string,
    { decompositions, language }: MorphemizeWord,
  ): Promise<{ parts: number; readings: number }> {
    const parts: number[] = [];
    const before = await this.morphemeIdsOf(manager, wordId);

    for (const [alternative, decomposition] of decompositions.entries()) {
      parts.push(
        await this.writeReading(manager, {
          alternative,
          decomposition,
          language,
          wordId,
        }),
      );
    }

    await manager.delete(WordMorpheme, {
      inWiktionary: true,
      split: MoreThanOrEqual(decompositions.length + 1),
      wordId,
    });
    await this.removeUnused(manager, before);

    return { parts: this.sum(parts), readings: decompositions.length };
  }

  // 🌎 Public Methods

  /**
   * Morphemizes a local snapshot after the lines already saved, skipping blank,
   * malformed and non-English ones. A changed file starts afresh.
   */
  async morphemizeFile(
    file: string,
    { batchSize }: MorphemizeOptions = {},
  ): Promise<MorphemizeSummary> {
    const { results, resumedFrom } = await this.graphRuns.runFile({
      batchSize,
      command: "morphemize",
      commit: async (lines) =>
        this.dataSource.transaction(async (manager) =>
          this.commitBatch(lines, manager),
        ),
      file,
    });

    return results.reduce(
      (total, batch) => this.addMorphemizeSummaries(total, batch),
      { ...EMPTY_MORPHEMIZE_SUMMARY, resumedFrom },
    );
  }
}
