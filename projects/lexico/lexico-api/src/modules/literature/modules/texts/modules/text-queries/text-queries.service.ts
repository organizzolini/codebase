import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  type Repository,
  Text,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../../../pagination/pagination.service";

import type { PaginationParameters } from "../../../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";

/** Looks up texts by identifier or slug and searches texts by title or slug. */
@Injectable()
export class TextQueriesService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Finds a text by id or slug. */
  public async findTextByLookup(
    id?: null | string,
    slug?: null | string,
  ): Promise<null | Text> {
    const where = (id && { id }) || (slug && { slug });
    return where
      ? this.textRepository.findOne({
          relations: { author: true, parentText: true },
          where,
        })
      : null;
  }

  /** Searches texts by title or slug with optional author filter. */
  public async searchTexts(
    query: string,
    authorId?: null | string,
    pagination?: PaginationParameters,
  ): Promise<Connection<Text>> {
    return this.paginationService.paginateSearch(
      {
        columns: ["text.title", "text.slug"],
        load: async (ids) => this.textRepository.findBy({ id: In(ids) }),
        parent: { id: authorId, key: "text.author_id" },
        rows: () => this.textRepository.createQueryBuilder("text"),
        sortKey: "text.title",
      },
      query,
      pagination,
    );
  }
}
