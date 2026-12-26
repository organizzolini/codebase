import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, type SelectQueryBuilder } from "typeorm";

import { WiktionaryPage } from "@codebase/lexico-db";

import { LEXICO_INGESTION_BY_ID } from "../../../ingestion-run/ingestion-run.constants";

import type {
  WiktionaryWordQuery,
  WiktionaryWordRange,
} from "./wiktionary-pages.types";

/**
 * Reads and saves the Wiktionary pages, ordered by lowercase word and then word.
 */
@Injectable()
export class WiktionaryPagesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(WiktionaryPage)
    private readonly pageRepository: Repository<WiktionaryPage>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Selects the pages whose words the range holds. */
  private selectRange({
    end,
    start,
  }: WiktionaryWordRange): SelectQueryBuilder<WiktionaryPage> {
    const query = this.pageRepository.createQueryBuilder("page");
    if (start !== undefined) this.whereWord(query, ">=", { start });
    if (end !== undefined) this.whereWord(query, "<=", { end });
    return query;
  }

  /** Compares each word with the named bound in the order the pages are read. */
  private whereWord(
    query: SelectQueryBuilder<WiktionaryPage>,
    operator: "<=" | ">" | ">=",
    bound: { after: string } | { end: string } | { start: string },
  ): void {
    const name = Object.keys(bound).join("");
    query.andWhere(
      `(lower(page.word) COLLATE "C", page.word COLLATE "C") ${operator} (lower(CAST(:${name} AS text)) COLLATE "C", CAST(:${name} AS text) COLLATE "C")`,
      bound,
    );
  }

  // 🌎 Public Methods

  /** Counts the words in a range. */
  public async countWords(range: WiktionaryWordRange): Promise<number> {
    return await this.selectRange(range).getCount();
  }

  /** The page of a word: as written if stored, else whatever its capitals. */
  public async findPage(word: string): Promise<null | WiktionaryPage> {
    const exact = await this.pageRepository.findOneBy({ word });
    if (exact) return exact;

    return await this.pageRepository
      .createQueryBuilder("page")
      .where(
        'lower(page.word) COLLATE "C" = lower(CAST(:word AS text)) COLLATE "C"',
        { word },
      )
      .orderBy('page.word COLLATE "C"', "DESC")
      .getOne();
  }

  /** The words of a range in order, without their pages. */
  public async findWords({
    after,
    limit,
    ...range
  }: WiktionaryWordQuery): Promise<string[]> {
    const query = this.selectRange(range)
      .select("page.word", "word")
      .orderBy('lower(page.word) COLLATE "C"')
      .addOrderBy('page.word COLLATE "C"')
      .limit(limit);
    if (after !== undefined) this.whereWord(query, ">", { after });

    const rows = await query.getRawMany<{ word: string }>();
    return rows.map((row) => row.word);
  }

  /** Whether a page is stored for the word as written. */
  public async hasPage(word: string): Promise<boolean> {
    return await this.pageRepository.existsBy({ word });
  }

  /** Adds the word's page, or replaces the one stored if it changed. */
  public async save(
    page: Pick<WiktionaryPage, "category" | "href" | "html" | "word">,
  ): Promise<void> {
    await this.pageRepository.upsert(
      {
        ...page,
        createdBy: LEXICO_INGESTION_BY_ID,
        updatedBy: LEXICO_INGESTION_BY_ID,
      },
      { conflictPaths: ["word"], skipUpdateIfNoValuesChanged: true },
    );
  }
}
