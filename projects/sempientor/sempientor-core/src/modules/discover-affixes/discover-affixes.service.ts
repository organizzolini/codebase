import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  COUNT_PREFIXES,
  COUNT_STORED,
  COUNT_SUFFIXES,
  CREATE_WORKING_TABLES,
  DELETE_STALE_AFFIXES,
  DELETE_STALE_LINKS,
  discoverAffixesInputSchema,
  FILL_LEMMAS,
  FIRST_LETTERS,
  LAST_LETTERS,
  LINK_PREFIXES,
  LINK_SUFFIXES,
  NO_AFFIXES,
  SET_ATTESTED,
  UPSERT_AFFIXES,
} from "./discover-affixes.constants";

import type {
  DiscoverAffixesInput,
  DiscoverAffixesSummary,
  LetterBatch,
} from "./discover-affixes.types";
import type { EntityManager } from "typeorm";

/**
 * Finds every prefix and suffix that enough words of a language share, with no
 * model: it counts them in Postgres one first or last letter at a time, so memory
 * stays bounded however large the lexicon, then stores each affix, links every
 * word to the affixes it bears, and marks the ones Wiktionary declares. A rerun
 * changes only what the lexicon changed, and keeps the id of every affix that stays.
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
    manager: EntityManager,
    batch: LetterBatch,
  ): Promise<void> {
    const letters = await manager.query<{ letter: string }[]>(batch.letters);

    for (const { letter } of letters) {
      await manager.query(batch.sql, [...batch.parameters, letter]);
    }
  }

  // 🌎 Public Methods

  /**
   * Discovers the affixes of one language and links its words to them, in one
   * transaction, so a failed run leaves the earlier result as it was.
   */
  async discoverAffixes(
    input: DiscoverAffixesInput = {},
  ): Promise<DiscoverAffixesSummary> {
    const { language, minimumAffixLength, minimumStemLength, minimumWords } =
      discoverAffixesInputSchema.parse(input);
    const lengths = [minimumAffixLength, minimumStemLength];

    return this.dataSource.transaction(async (manager) => {
      for (const statement of CREATE_WORKING_TABLES) {
        await manager.query(statement);
      }

      await manager.query(FILL_LEMMAS, [language]);
      await this.eachLetter(manager, {
        letters: FIRST_LETTERS,
        parameters: [...lengths, minimumWords],
        sql: COUNT_PREFIXES,
      });
      await this.eachLetter(manager, {
        letters: LAST_LETTERS,
        parameters: [...lengths, minimumWords],
        sql: COUNT_SUFFIXES,
      });
      await manager.query(UPSERT_AFFIXES, [language]);

      const removed = await manager.query<{ count: number }[]>(
        DELETE_STALE_AFFIXES,
        [language],
      );

      await manager.query(SET_ATTESTED, [language]);
      await manager.query(DELETE_STALE_LINKS, [language, minimumStemLength]);
      await this.eachLetter(manager, {
        letters: FIRST_LETTERS,
        parameters: [language, ...lengths],
        sql: LINK_PREFIXES,
      });
      await this.eachLetter(manager, {
        letters: LAST_LETTERS,
        parameters: [language, ...lengths],
        sql: LINK_SUFFIXES,
      });

      const [stored = NO_AFFIXES] = await manager.query<
        Omit<DiscoverAffixesSummary, "removed">[]
      >(COUNT_STORED, [language]);

      return { ...stored, removed: removed[0]?.count ?? 0 };
    });
  }
}
