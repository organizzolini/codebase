import { Injectable } from "@nestjs/common";
import { MoreThanOrEqual } from "typeorm";

import {
  Morpheme,
  Morphemization,
  MorphemizationPart,
  Word,
} from "@codebase/sempientor-db";

import { ResumableLinesService } from "../resumable-lines/resumable-lines.service";
import { openLinesFile } from "../resumable-lines/resumable-lines.utilities";

import {
  EMPTY_MORPHEMIZE_SUMMARY,
  MORPHEMIZE_CHECKPOINT_PREFIX,
} from "./morphemize.constants";
import {
  addMorphemizeSummaries,
  parseMorphemizeLine,
  sum,
} from "./morphemize.utilities";

import type {
  Decomposition,
  MorphemizeInput,
  MorphemizeSummary,
  MorphemizeWord,
  Reading,
} from "./morphemize.types";
import type { EntityManager } from "typeorm";

/**
 * Links each ingested word to the morphemes its etymology templates state, from
 * a lexicon stream, so it can resume. A word the templates do not decompose is
 * recorded as unmorphemized; a rerun replaces readings and drops stale parts.
 */
@Injectable()
export class MorphemizeService {
  // 🏗 Dependency Injection

  constructor(private readonly resumableLines: ResumableLinesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes one batch in the transaction that moves the checkpoint, then returns what it did. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<MorphemizeSummary> {
    const parsed = lines.map((line) => parseMorphemizeLine(line));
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
      morphemizationsWritten: written.readings,
      otherLanguage: parsed.filter((line) => line.kind === "other-language")
        .length,
      partsWritten: written.parts,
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

  /** Upserts the decomposition's morphemes and returns their ids in word order. */
  private async writeMorphemes(
    manager: EntityManager,
    language: string,
    decomposition: Decomposition,
  ): Promise<string[]> {
    const keyOf = ({ form, kind }: Decomposition[number]): string =>
      JSON.stringify([form, kind]);
    const distinct = [
      ...new Map(decomposition.map((piece) => [keyOf(piece), piece])).values(),
    ];
    const { identifiers } = await manager.upsert(
      Morpheme,
      distinct.map(({ form, kind }) => ({ form, kind, language })),
      ["language", "form", "kind"],
    );
    const idByKey = new Map(
      distinct.map((piece, index) => [
        keyOf(piece),
        identifiers[index]?.["id"] as string,
      ]),
    );

    return decomposition.map((piece) => `${idByKey.get(keyOf(piece))}`);
  }

  /** Upserts one reading and its parts, and deletes the parts past its length. */
  private async writeReading(
    manager: EntityManager,
    { alternative, decomposition, language, wordId }: Reading,
  ): Promise<number> {
    const { identifiers } = await manager.upsert(
      Morphemization,
      { alternative, status: "decomposed", wordId },
      ["wordId", "alternative"],
    );
    const morphemizationId = identifiers[0]?.["id"] as string;
    const morphemeIds = await this.writeMorphemes(
      manager,
      language,
      decomposition,
    );

    await manager.upsert(
      MorphemizationPart,
      morphemeIds.map((morphemeId, position) => ({
        morphemeId,
        morphemizationId,
        position,
      })),
      ["morphemizationId", "position"],
    );
    await manager.delete(MorphemizationPart, {
      morphemizationId,
      position: MoreThanOrEqual(decomposition.length),
    });

    return decomposition.length;
  }

  /** Records the word as unmorphemized: reading zero with no parts, and no other reading. */
  private async writeUnmorphemized(
    manager: EntityManager,
    wordId: string,
  ): Promise<void> {
    const { identifiers } = await manager.upsert(
      Morphemization,
      { alternative: 0, status: "unmorphemized", wordId },
      ["wordId", "alternative"],
    );

    await manager.delete(MorphemizationPart, {
      morphemizationId: identifiers[0]?.["id"] as string,
    });
  }

  /** Writes the word's readings, or the unmorphemized record, and removes the readings it dropped. */
  private async writeWord(
    manager: EntityManager,
    wordId: string,
    { decompositions, language }: MorphemizeWord,
  ): Promise<{ parts: number; readings: number }> {
    const readings = Math.max(decompositions.length, 1);
    const parts: number[] = [];

    if (decompositions.length === 0) {
      await this.writeUnmorphemized(manager, wordId);
    }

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

    // Parts go with their reading, by cascade.
    await manager.delete(Morphemization, {
      alternative: MoreThanOrEqual(readings),
      wordId,
    });

    return { parts: sum(parts), readings };
  }

  // 🌎 Public Methods

  /** Reads `stream` after the committed lines, skipping blank, malformed and non-English ones. */
  async morphemize({
    batchSize,
    identity,
    stream,
  }: MorphemizeInput): Promise<MorphemizeSummary> {
    const { batches, resumedFrom } = await this.resumableLines.read({
      batchSize,
      checkpoint: `${MORPHEMIZE_CHECKPOINT_PREFIX}${identity}`,
      commit: async (lines, manager) => this.commitBatch(lines, manager),
      stream,
    });

    return batches.reduce(
      (total, batch) => addMorphemizeSummaries(total, batch),
      { ...EMPTY_MORPHEMIZE_SUMMARY, resumedFrom },
    );
  }

  /**
   * Morphemizes a local snapshot, named by its file name and size so another
   * download under the same name starts afresh.
   */
  async morphemizeFile(file: string): Promise<MorphemizeSummary> {
    const { identity, stream } = await openLinesFile(file);

    return this.morphemize({ identity, stream });
  }
}
