import { Injectable } from "@nestjs/common";
import { IsNull, MoreThanOrEqual, Not } from "typeorm";

import {
  Affix,
  DataSource,
  Morpheme,
  MorphemeForm,
  Morphemization,
  MorphemizationPart,
  Word,
  WordMorpheme,
} from "@codebase/sempientor-db";

import { GraphRunsService } from "../graph-runs/graph-runs.service";

import { EMPTY_MORPHEMIZE_SUMMARY } from "./morphemize.constants";
import {
  addMorphemizeSummaries,
  parseMorphemizeLine,
  sum,
} from "./morphemize.utilities";

import type {
  Decomposition,
  MorphemizeOptions,
  MorphemizeSummary,
  MorphemizeWord,
  PartReference,
  Reading,
} from "./morphemize.types";
import type { AffixKind } from "@codebase/sempientor-db";
import type { EntityManager } from "typeorm";

/**
 * Links each ingested word to the roots and attested affixes its etymology
 * templates state, from a lexicon file, a batch per graph checkpoint so it resumes by byte
 * offset. A word the templates do not decompose is recorded as unmorphemized;
 * a rerun replaces readings, drops stale parts and morphemes nothing uses.
 */
@Injectable()
export class MorphemizeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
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

  /** Writes one batch, then returns what it did. */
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

  /** The id of the word a root spells: the same lemma, first by part of speech and etymology. */
  private async lemmaWordId(
    manager: EntityManager,
    language: string,
    lemma: string,
  ): Promise<null | string> {
    const word = await manager.findOne(Word, {
      order: { etymologyNumber: "ASC", partOfSpeech: "ASC" },
      where: { language, lemma },
    });

    return word?.id ?? null;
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

  /** Upserts the reading's morphemes as forms, and returns their ids in word order. */
  private async writeMorphemeForms(
    manager: EntityManager,
    language: string,
    decomposition: Decomposition,
  ): Promise<string[]> {
    const ids: string[] = [];

    for (const { form, kind } of decomposition) {
      const wordId =
        kind === "prefix" || kind === "suffix"
          ? null
          : await this.lemmaWordId(manager, language, form);

      await manager.upsert(
        MorphemeForm,
        { form, inWiktionary: true, kind, language, wordId },
        ["language", "kind", "form"],
      );

      const morpheme = await manager.findOneByOrFail(MorphemeForm, {
        form,
        kind,
        language,
      });

      ids.push(morpheme.id);
    }

    return ids;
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

  /** Upserts the reading as its split of the word, and deletes the positions past its length. */
  private async writeSplit(
    manager: EntityManager,
    { alternative, decomposition, language, wordId }: Reading,
  ): Promise<void> {
    const split = alternative + 1;
    const morphemeIds = await this.writeMorphemeForms(
      manager,
      language,
      decomposition,
    );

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
      position: MoreThanOrEqual(decomposition.length),
      split,
      wordId,
    });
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
      await this.writeSplit(manager, {
        alternative,
        decomposition,
        language,
        wordId,
      });
    }

    // Parts go with their reading, by cascade.
    await manager.delete(Morphemization, {
      alternative: MoreThanOrEqual(readings),
      wordId,
    });
    await manager.delete(WordMorpheme, {
      split: MoreThanOrEqual(decompositions.length + 1),
      wordId,
    });
    await this.removeUnused(manager, before);

    return { parts: sum(parts), readings };
  }

  // 🌎 Public Methods

  /**
   * Morphemizes a local snapshot after the lines already saved,
   * skipping blank, malformed and non-English ones. The thread is named by the
   * file's name and size, so another download under the same name starts
   * afresh.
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
      (total, batch) => addMorphemizeSummaries(total, batch),
      { ...EMPTY_MORPHEMIZE_SUMMARY, resumedFrom },
    );
  }
}
