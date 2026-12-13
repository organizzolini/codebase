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
  DELETE_STALE_AFFIXES,
  DELETE_STALE_LINKS,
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
  LINK_PREFIXES,
  LINK_SUFFIXES,
  NEXT_PREFIX_WORDS,
  NEXT_SUFFIX_WORDS,
  NO_AFFIXES,
  PREFIX_CANDIDATES,
  RECORD_REAL_SPLITS,
  RECOUNT_KEPT_AFFIXES,
  RESET_JIT,
  SET_ATTESTED,
  SPLIT_LETTERS,
  SUFFIX_CANDIDATES,
  UPSERT_AFFIXES,
  UPSERT_SPEECH_PARTS,
  UPSERT_SPLIT_AFFIXES,
  UPSERT_SPLIT_ROOTS,
  WORDS_AMONG,
  WRITE_SPLITS,
} from "./discover-affixes.constants";
import { restoredStems } from "./discover-affixes.utilities";

import type {
  DiscoverAffixesInput,
  DiscoverAffixesOptions,
  DiscoverAffixesSummary,
  LetterBatch,
  LinkBatch,
  LinkProgress,
  SplitCandidate,
  SplitFind,
  SplitWord,
} from "./discover-affixes.types";
import type { QueryRunner } from "typeorm";

/**
 * Finds every prefix and suffix that enough words of a language share, with no
 * model, counting in Postgres one letter at a time. One transaction stores,
 * attests and trims affixes (keeping attested or sense-bearing ones); then one
 * transaction per letter links words. A rerun finishes an interrupted run.
 */
@Injectable()
export class DiscoverAffixesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Finds the real splits among the candidates: those whose first restored stem is another scanned word, and whose affix holds no shorter real one of the word. */
  private async chooseRealSplits(
    runner: QueryRunner,
    kind: "prefix" | "suffix",
    candidates: SplitCandidate[],
  ): Promise<SplitCandidate[]> {
    const restored = new Map(
      candidates.map(({ stem }) => [stem, restoredStems(stem, kind)]),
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

  /** Links the words of each first or last letter in a transaction of its own, reporting each commit. */
  private async linkByLetter(
    runner: QueryRunner,
    { kind, onProgress, parameters }: LinkBatch,
  ): Promise<void> {
    const prefix = kind === "prefix";
    const letters = await runner.manager.query<{ letter: string }[]>(
      prefix ? FIRST_LETTERS : LAST_LETTERS,
    );

    for (const { letter } of letters) {
      await runner.startTransaction();

      let links: number;

      try {
        const [row] = await runner.manager.query<{ count: number }[]>(
          prefix ? LINK_PREFIXES : LINK_SUFFIXES,
          [...parameters, letter],
        );

        links = row?.count ?? 0;
        await runner.commitTransaction();
      } catch (error) {
        await runner.rollbackTransaction();
        throw error;
      }

      onProgress({ kind, letter, links });
    }
  }

  /** Counts, stores and attests the affixes, and drops the stale ones, in one transaction. */
  private async storeAffixes(
    runner: QueryRunner,
    options: DiscoverAffixesOptions,
  ): Promise<number> {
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
    await manager.query(UPSERT_AFFIXES, [language]);

    for (const statement of ANALYZE_AFFIXES) {
      await manager.query(statement);
    }

    await manager.query(SET_ATTESTED, [language]);

    const removed = await manager.query<{ count: number }[]>(
      DELETE_STALE_AFFIXES,
      [language],
    );

    await manager.query(RECOUNT_KEPT_AFFIXES, [language, minimumStemLength]);
    await manager.query(DELETE_STALE_LINKS, [language, minimumStemLength]);

    return removed[0]?.count ?? 0;
  }

  /** Runs `storeAffixes` as one transaction, rolled back whole on a failure. */
  private async storeInTransaction(
    runner: QueryRunner,
    options: DiscoverAffixesOptions,
  ): Promise<number> {
    await runner.startTransaction();

    try {
      const removed = await this.storeAffixes(runner, options);

      await runner.commitTransaction();

      return removed;
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    }
  }

  /** Finds every real split of both kinds, keeps the affixes enough words split on, and writes them chunk by chunk. */
  private async storeSplits(
    runner: QueryRunner,
    options: DiscoverAffixesOptions,
  ): Promise<void> {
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

    for (const kind of ["prefix", "suffix"] as const) {
      const letters = await manager.query<{ letter: string }[]>(SPLIT_LETTERS, [
        kind,
      ]);

      for (const { letter } of letters) {
        await this.inTransaction(runner, async () => {
          for (const statement of [
            UPSERT_SPLIT_AFFIXES,
            UPSERT_SPLIT_ROOTS,
            WRITE_SPLITS,
          ]) {
            await manager.query(statement, [language, kind, letter]);
          }
        });
      }
    }

    await this.inTransaction(runner, async () => {
      await manager.query(UPSERT_SPEECH_PARTS, [language]);
      await manager.query(DELETE_STALE_SPEECH_PARTS, [language]);
      await manager.query(DELETE_STALE_SPLITS, [language]);
      await manager.query(COUNT_SPLIT_WORDS, [language]);
      await manager.query(DELETE_UNUSED_SPLIT_AFFIXES, [language]);
    });
  }

  // 🌎 Public Methods

  /**
   * Discovers the affixes of one language and links its words to them.
   * `onProgress` hears each committed chunk of links.
   */
  async discoverAffixes(
    input: DiscoverAffixesInput = {},
    onProgress: LinkProgress = () => {},
  ): Promise<DiscoverAffixesSummary> {
    const options = discoverAffixesInputSchema.parse(input);
    const { language, minimumAffixLength, minimumStemLength } = options;
    const runner = this.dataSource.createQueryRunner();

    await runner.connect();

    try {
      for (const statement of CREATE_WORKING_TABLES) {
        await runner.manager.query(statement);
      }

      const removed = await this.storeInTransaction(runner, options);

      for (const kind of ["prefix", "suffix"] as const) {
        await this.linkByLetter(runner, {
          kind,
          onProgress,
          parameters: [language, minimumAffixLength, minimumStemLength],
        });
      }

      await this.storeSplits(runner, options);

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
}
