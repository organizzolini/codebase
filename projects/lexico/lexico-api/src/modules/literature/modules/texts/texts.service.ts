import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  type Repository,
  Text,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../pagination/pagination.service";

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
    if (id) {
      return this.textRepository.findOne({
        relations: {
          author: true,
          parentText: true,
        },
        where: { id },
      });
    }
    if (slug) {
      return this.textRepository.findOne({
        relations: {
          author: true,
          parentText: true,
        },
        where: { slug },
      });
    }
    return null;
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
    const clean = query.trim();
    if (clean.length === 0) {
      return this.paginationService.createEmptyConnection<Text>();
    }

    return this.paginationService.paginateQuery(
      {
        filter: () => {
          const texts = this.textRepository
            .createQueryBuilder("text")
            .where(
              "(LOWER(text.title) LIKE :query OR LOWER(text.slug) LIKE :query)",
              { query: `%${clean.toLowerCase()}%` },
            );
          if (authorId) {
            texts.andWhere("text.author_id = :authorId", { authorId });
          }
          return texts;
        },
        load: async (ids) => this.textRepository.findBy({ id: In(ids) }),
        sortKey: "text.title",
      },
      pagination,
    );
  }
}
