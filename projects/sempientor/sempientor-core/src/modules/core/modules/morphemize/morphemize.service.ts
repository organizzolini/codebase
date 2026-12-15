import { Injectable } from "@nestjs/common";
import { IsNull, MoreThanOrEqual, Not } from "typeorm";

import {
  Affix,
  Morpheme,
  Morphemization,
  MorphemizationPart,
  Word,
} from "@codebase/sempientor-db";

import { ResumableLinesService } from "../../../resumable-lines/resumable-lines.service";
import { openLinesFile } from "../../../resumable-lines/resumable-lines.utilities";

import { MorphemizeEntriesService } from "./modules/morphemize-entries/morphemize-entries.service";
import {
  EMPTY_MORPHEMIZE_SUMMARY,
  MORPHEMIZE_CHECKPOINT_PREFIX,
} from "./morphemize.constants";

import type {
  Decomposition,
  MorphemizeInput,
  MorphemizeSummary,
  MorphemizeWord,
  PartReference,
  Reading,
} from "./morphemize.types";
import type { AffixKind } from "@codebase/sempientor-db";
import type { EntityManager } from "typeorm";

/**
 * Links each ingested word to the roots and attested affixes its etymology
 * templates state, from a lexicon stream, so it can resume. A word the
 * templates do not decompose is recorded as unmorphemized; a rerun replaces
 * readings, drops stale parts and morphemes nothing uses.
 */
@Injectable()
export class MorphemizeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly morphemizeEntries: MorphemizeEntriesService,
    private readonly resumableLines: ResumableLinesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The id of the affix a prefix or suffix stands for, written attested if absent or not yet. */
  private async attestedAffixId(
    manager: EntityManager,
    {
      form,
      kind,
      language,
    }: { form: string; kind: AffixKind; language: string },
  ): Promise<string> {
    await manager.query(
      `insert into affixes (language, form, kind, attested) values ($1, $2, $3, true)
       on conflict (language, form, kind)
       do update set attested = true, updated_at = now() where not affixes.attested`,
      [language, form, kind],
    );

    const affix = await manager.findOneByOrFail(Affix, {
      form,
      kind,
      language,
    });

    return affix.id;
  }

  /** Writes one batch in the transaction that moves the checkpoint, then returns what it did. */
  private async commitBatch(
    lines: string[],
    manager: EntityManager,
  ): Promise<MorphemizeSummary> {
    const parsed = lines.map((line) =>
      this.morphemizeEntries.parseMorphemizeLine(line),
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

  /** The ids of the morphemes the word's readings use now, before a rewrite. */
  private async morphemeIdsOf(
    manager: EntityManager,
    wordId: string,
  ): Promise<string[]> {
    const parts = await manager.findBy(MorphemizationPart, {
      morphemization: { wordId },
      rootId: Not(IsNull()),
    });

    return [...new Set(parts.flatMap(({ rootId }) => rootId ?? []))];
  }

  /** Deletes those of `morphemeIds` no part uses any more, such as an old kind of a reclassified form. */
  private async removeUnused(
    manager: EntityManager,
    morphemeIds: string[],
  ): Promise<void> {
    for (const morphemeId of morphemeIds) {
      if (
        !(await manager.existsBy(MorphemizationPart, { rootId: morphemeId }))
      ) {
        await manager.delete(Morpheme, { id: morphemeId });
      }
    }
  }

  /** Upserts the decomposition's pieces and returns the part each fills, in word order. */
  private async writePieces(
    manager: EntityManager,
    language: string,
    decomposition: Decomposition,
  ): Promise<PartReference[]> {
    const pieces: PartReference[] = [];

    for (const { form, kind } of decomposition) {
      if (kind === "prefix" || kind === "suffix") {
        pieces.push({
          affixId: await this.attestedAffixId(manager, {
            form,
            kind,
            language,
          }),
          rootId: null,
        });
      } else {
        await manager.upsert(Morpheme, { form, kind, language }, [
          "language",
          "form",
          "kind",
        ]);

        const morpheme = await manager.findOneByOrFail(Morpheme, {
          form,
          kind,
          language,
        });

        pieces.push({ affixId: null, rootId: morpheme.id });
      }
    }

    return pieces;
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
    const pieces = await this.writePieces(manager, language, decomposition);

    await manager.upsert(
      MorphemizationPart,
      pieces.map(({ affixId, rootId }, position) => ({
        affixId,
        morphemizationId,
        position,
        rootId,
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
    const before = await this.morphemeIdsOf(manager, wordId);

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
    await this.removeUnused(manager, before);

    return { parts: this.morphemizeEntries.sum(parts), readings };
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
      (total, batch) =>
        this.morphemizeEntries.addMorphemizeSummaries(total, batch),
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
