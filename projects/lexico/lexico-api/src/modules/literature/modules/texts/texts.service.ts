import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  type Repository,
  Text,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../pagination/pagination.service";

import { TextQueriesService } from "./modules/text-queries/text-queries.service";

import type { PaginationParameters } from "../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";

/**
 * Service for text lookup, listing, and search.
 */
@Injectable()
export class TextsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
    @Inject(TextQueriesService)
    private readonly textQueriesService: TextQueriesService,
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
    return this.textQueriesService.findTextByLookup(id, slug);
  }

  /**
   * Lists texts using Relay pagination with the same author and parent text filters.
   */
  public async listTextsConnection(
    authorId?: null | string,
    parentTextId?: null | string,
    pagination?: PaginationParameters,
  ): Promise<Connection<Text>> {
    return this.paginationService.paginateQuery(
      {
        filter: () => {
          const query = this.textRepository.createQueryBuilder("text");
          if (authorId) {
            query.andWhere("text.author_id = :authorId", { authorId });
          }
          if (parentTextId) {
            query.andWhere("text.parent_text_id = :parentTextId", {
              parentTextId,
            });
          }
          return query;
        },
        load: async (ids) =>
          this.textRepository.find({
            relations: { author: true, parentText: true },
            where: { id: In(ids) },
          }),
        sortKey: "text.title",
      },
      pagination,
    );
  }

  /** Searches texts by title or slug with optional author filter. */
  public async searchTexts(
    query: string,
    authorId?: null | string,
    pagination?: PaginationParameters,
  ): Promise<Connection<Text>> {
    return this.textQueriesService.searchTexts(query, authorId, pagination);
  }
}
