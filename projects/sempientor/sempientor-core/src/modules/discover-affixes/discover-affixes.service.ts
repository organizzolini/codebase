import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  ANALYZE_AFFIXES,
  ANALYZE_LEMMAS,
  COUNT_PREFIXES,
  COUNT_SPLIT_WORDS,
  COUNT_STORED,
  COUNT_SUFFIXES,
  CREATE_WORKING_TABLES,
  DELETE_STALE_SPEECH_PARTS,
  DELETE_STALE_SPLITS,
  DELETE_THIN_SPLITS,
  DELETE_UNUSED_SPLIT_AFFIXES,
  discoverAffixesInputSchema,
  DROP_WORKING_TABLES,
  FILL_LEMMAS,
  FILL_SPLIT_AFFIXES,
  FILL_WIKTIONARY_AFFIXES,
  FIRST_LETTERS,
  LAST_LETTERS,
  NEXT_PREFIX_WORDS,
  NEXT_SUFFIX_WORDS,
  NO_AFFIXES,
  PREFIX_CANDIDATES,
  RECORD_REAL_SPLITS,
  RESET_JIT,
  SPLIT_LETTERS,
  SUFFIX_CANDIDATES,
  UPSERT_SPEECH_PARTS,
  UPSERT_SPLIT_AFFIXES,
  UPSERT_SPLIT_ROOTS,
  WORDS_AMONG,
  WRITE_SPLITS,
} from "./discover-affixes.constants";

import type {
  DiscoverAffixesInput,
  DiscoverAffixesOptions,
  DiscoverAffixesSummary,
  LetterBatch,
  LinkProgress,
  SplitCandidate,
  SplitFind,
  SplitWord,
} from "./discover-affixes.types";
import type { QueryRunner } from "typeorm";

/**
 * Finds every prefix and suffix that enough words of a language share, with no
 * model, counting in Postgres one letter at a time, then writes the real splits
 * as morphemes and word splits, one transaction per letter. A rerun finishes an
 * interrupted run.
 */
@Injectable()
export class DiscoverAffixesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Keeps the real splits: a restored stem that is another scanned word, with
   * no shorter real affix on the word.
   */
  private async chooseRealSplits(
    runner: QueryRunner,
    kind: "prefix" | "suffix",
    candidates: SplitCandidate[],
  ): Promise<SplitCandidate[]> {
    const restored = new Map(
      candidates.map(({ stem }) => [stem, this.restoredStems(stem, kind)]),
    );
    const found = await runner.manager.query<{ lemma: string }[]>(WORDS_AMONG, [
      [...new Set([...restored.values()].flat())],
    ]);
    const lemmas = new Set(found.map(({ lemma }) => lemma));

    // A restored stem equal to the word itself (`bake` for `bake`) is no split, so the next one is tried.
    const real = candidates.flatMap((candidate) => {
      const stem = restored
        .get(candidate.stem)
        ?.find((word) => lemmas.has(word) && word !== candidate.lemma);

      return stem === undefined ? [] : [{ ...candidate, stem }];
    });

    // An affix holding a shorter real one (`-yish` holds `-ish`) only moves a letter into the stem.
    return real.filter(
      (candidate) =>
        !real.some(
          (other) =>
            other.wordId === candidate.wordId &&
            other.form !== candidate.form &&
            (kind === "prefix"
              ? candidate.form.startsWith(other.form)
              : candidate.form.endsWith(other.form)),
        ),
    );
  }

  /** Refreshes the speech parts and counts, drops stale splits, and returns how many unused affixes it deleted. */
  private async cleanUp(
    runner: QueryRunner,
    language: string,
  ): Promise<number> {
    const { manager } = runner;
    let removed = 0;

    await this.inTransaction(runner, async () => {
      await manager.query(UPSERT_SPEECH_PARTS, [language]);
      await manager.query(DELETE_STALE_SPEECH_PARTS, [language]);
      await manager.query(DELETE_STALE_SPLITS, [language]);
      await manager.query(COUNT_SPLIT_WORDS, [language]);

      const [row] = await manager.query<{ count: number }[]>(
        DELETE_UNUSED_SPLIT_AFFIXES,
        [language],
      );

      removed = row?.count ?? 0;
    });

    return removed;
  }

  /** Fills the scan list and counts every prefix and suffix enough words share. */
  private async countAffixes(
    runner: QueryRunner,
    options: DiscoverAffixesOptions,
  ): Promise<void> {
    const { language, minimumAffixLength, minimumStemLength, minimumWords } =
      options;
    const lengths = [minimumAffixLength, minimumStemLength];
    const { manager } = runner;

    await manager.query(FILL_LEMMAS, [language]);
    await manager.query(ANALYZE_LEMMAS);
    await this.eachLetter(runner, {
      letters: FIRST_LETTERS,
      parameters: [...lengths, minimumWords],
      sql: COUNT_PREFIXES,
    });
    await this.eachLetter(runner, {
      letters: LAST_LETTERS,
      parameters: [...lengths, minimumWords],
      sql: COUNT_SUFFIXES,
    });
    await manager.query(ANALYZE_AFFIXES);
  }

  /** Runs `batch.sql` once for each letter `batch.letters` returns, with `batch.parameters` then the letter. */
  private async eachLetter(
    runner: QueryRunner,
    batch: LetterBatch,
  ): Promise<void> {
    const letters = await runner.manager.query<{ letter: string }[]>(
      batch.letters,
    );

    for (const { letter } of letters) {
      await runner.manager.query(batch.sql, [...batch.parameters, letter]);
    }
  }

  /** Finds the real splits of the words with one first or last letter, a page of words at a time. */
  private async findSplitsByLetter(
    runner: QueryRunner,
    { kind, letter, options }: SplitFind,
  ): Promise<void> {
    const prefix = kind === "prefix";
    // The nil uuid sorts below every uuidv7, so the first page starts at the first word.
    let cursor: [string, string] = ["", "00000000-0000-0000-0000-000000000000"];

    for (;;) {
      const words = await runner.manager.query<SplitWord[]>(
        prefix ? NEXT_PREFIX_WORDS : NEXT_SUFFIX_WORDS,
        [options.language, letter, ...cursor],
      );
      const last = words.at(-1);

      if (last === undefined) {
        return;
      }

      cursor = [last.lemma, last.id];

      const candidates = await runner.manager.query<SplitCandidate[]>(
        prefix ? PREFIX_CANDIDATES : SUFFIX_CANDIDATES,
        [
          words.map(({ id }) => id),
          words.map(({ lemma }) => lemma),
          options.minimumStemLength,
        ],
      );
      const real = await this.chooseRealSplits(runner, kind, candidates);

      await runner.manager.query(RECORD_REAL_SPLITS, [
        real.map(({ wordId }) => wordId),
        kind,
        real.map(({ form }) => form),
        real.map(({ stem }) => stem),
        letter,
      ]);
    }
  }

  /** Runs `work` in a transaction, rolled back whole on a failure. */
  private async inTransaction(
    runner: QueryRunner,
    work: () => Promise<void>,
  ): Promise<void> {
    await runner.startTransaction();

    try {
      await work();
      await runner.commitTransaction();
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    }
  }

  /** Whether `letter` is a consonant, the only kind a stem doubles. */
  private isConsonant(letter: string): boolean {
    return letter !== "" && !"aeiou".includes(letter);
  }

  /** Finds every real split of both kinds, keeps the affixes enough words split on, and writes them chunk by chunk. */
  private async storeSplits(
    runner: QueryRunner,
    options: DiscoverAffixesOptions,
    onProgress: LinkProgress,
  ): Promise<number> {
    const { language, minimumWords } = options;
    const { manager } = runner;

    await manager.query(FILL_WIKTIONARY_AFFIXES, [language]);
    await manager.query(FILL_SPLIT_AFFIXES);

    for (const kind of ["prefix", "suffix"] as const) {
      const letters = await manager.query<{ letter: string }[]>(
        kind === "prefix" ? FIRST_LETTERS : LAST_LETTERS,
      );

      for (const { letter } of letters) {
        await this.findSplitsByLetter(runner, { kind, letter, options });
      }
    }

    await manager.query(DELETE_THIN_SPLITS, [minimumWords]);
    await this.writeSplits(runner, language, onProgress);

    return this.cleanUp(runner, language);
  }

  /** Writes the kept affixes, stem roots and splits of each kind, one chunk per transaction. */
  private async writeSplits(
    runner: QueryRunner,
    language: string,
    onProgress: LinkProgress,
  ): Promise<void> {
    const { manager } = runner;

    for (const kind of ["prefix", "suffix"] as const) {
      const letters = await manager.query<{ letter: string }[]>(SPLIT_LETTERS, [
        kind,
      ]);

      for (const { letter } of letters) {
        let links = 0;

        await this.inTransaction(runner, async () => {
          for (const statement of [UPSERT_SPLIT_AFFIXES, UPSERT_SPLIT_ROOTS]) {
            await manager.query(statement, [language, kind, letter]);
          }

          const [row] = await manager.query<{ count: number }[]>(WRITE_SPLITS, [
            language,
            kind,
            letter,
          ]);

          links = row?.count ?? 0;
        });
        onProgress({ kind, letter, links });
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Discovers the affixes of one language and splits its words on them.
   * `onProgress` hears each committed chunk of splits.
   */
  async discoverAffixes(
    input: DiscoverAffixesInput = {},
    onProgress: LinkProgress = () => {},
  ): Promise<DiscoverAffixesSummary> {
    const options = discoverAffixesInputSchema.parse(input);
    const { language } = options;
    const runner = this.dataSource.createQueryRunner();

    await runner.connect();

    try {
      for (const statement of CREATE_WORKING_TABLES) {
        await runner.manager.query(statement);
      }

      await this.countAffixes(runner, options);

      const removed = await this.storeSplits(runner, options, onProgress);

      const [stored = NO_AFFIXES] = await runner.manager.query<
        Omit<DiscoverAffixesSummary, "removed">[]
      >(COUNT_STORED, [language]);

      return { ...stored, removed };
    } finally {
      await runner.manager.query(DROP_WORKING_TABLES);
      await runner.manager.query(RESET_JIT);
      await runner.release();
    }
  }

  /**
   * Words a stem may stand for, literal first: the stem, an `e` restored,
   * undoubled, or `i` as `y`; prefixes never restore.
   */
  restoredStems(stem: string, kind: "prefix" | "suffix"): string[] {
    if (kind === "prefix") {
      return [stem];
    }

    const last = stem.at(-1) ?? "";
    const candidates = [
      stem,
      `${stem}e`,
      ...(last === stem.at(-2) && this.isConsonant(last)
        ? [stem.slice(0, -1)]
        : []),
      ...(last === "i" ? [`${stem.slice(0, -1)}y`] : []),
    ];

    return [...new Set(candidates)];
  }
}
