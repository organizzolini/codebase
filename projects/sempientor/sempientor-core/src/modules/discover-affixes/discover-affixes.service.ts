import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  ANALYZE_AFFIXES,
  ANALYZE_LEMMAS,
  COUNT_PREFIXES,
  COUNT_STORED,
  COUNT_SUFFIXES,
  CREATE_WORKING_TABLES,
  DELETE_STALE_AFFIXES,
  DELETE_STALE_LINKS,
  discoverAffixesInputSchema,
  DROP_WORKING_TABLES,
  FILL_LEMMAS,
  FIRST_LETTERS,
  LAST_LETTERS,
  LINK_PREFIXES,
  LINK_SUFFIXES,
  NO_AFFIXES,
  RECOUNT_KEPT_AFFIXES,
  RESET_JIT,
  SET_ATTESTED,
  UPSERT_AFFIXES,
} from "./discover-affixes.constants";

import type {
  DiscoverAffixesInput,
  DiscoverAffixesOptions,
  DiscoverAffixesSummary,
  LetterBatch,
  LinkBatch,
  LinkProgress,
} from "./discover-affixes.types";
import type { QueryRunner } from "typeorm";

/**
 * Finds every prefix and suffix that enough words of a language share, with no
 * model: it counts them in Postgres one first or last letter at a time, so memory
 * stays bounded however large the lexicon. One transaction stores the affixes,
 * marks the ones Wiktionary declares and drops stale ones, keeping any that is
 * declared or has induced senses; then one transaction per letter links words
 * to the affixes they bear. Every step is idempotent, so a rerun finishes an
 * interrupted run and changes only what the lexicon changed.
 */
@Injectable()
export class DiscoverAffixesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
  private async storeAtomically(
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

      const removed = await this.storeAtomically(runner, options);

      for (const kind of ["prefix", "suffix"] as const) {
        await this.linkByLetter(runner, {
          kind,
          onProgress,
          parameters: [language, minimumAffixLength, minimumStemLength],
        });
      }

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
