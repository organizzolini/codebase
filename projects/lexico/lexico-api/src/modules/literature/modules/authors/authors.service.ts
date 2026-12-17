import { Inject, Injectable } from "@nestjs/common";

import {
  Author,
  In,
  InjectRepository,
  type Repository,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../pagination/pagination.service";

import type { PaginationParameters } from "../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";

/**
 * Service for author lookup, listing, and search.
 */
@Injectable()
export class AuthorsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Author)
    private readonly authorRepository: Repository<Author>,
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Finds an author by id or slug. */
  public async findAuthorByLookup(
    id?: null | string,
    slug?: null | string,
  ): Promise<Author | null> {
    if (id) {
      return this.authorRepository.findOneBy({ id });
    }
    if (slug) {
      return this.authorRepository.findOneBy({ slug });
    }
    return null;
  }

  /**
   * Lists authors by name using Relay pagination.
   */
  public async listAuthorsConnection(
    pagination?: PaginationParameters,
  ): Promise<Connection<Author>> {
    return this.paginationService.paginateQuery(
      {
        filter: () => this.authorRepository.createQueryBuilder("author"),
        load: async (ids) => this.authorRepository.findBy({ id: In(ids) }),
        sortKey: "author.name",
      },
      pagination,
    );
  }

  /** Searches authors by name or slug with a simple substring filter. */
  public async searchAuthors(
    query: string,
    pagination?: PaginationParameters,
  ): Promise<Connection<Author>> {
    const clean = query.trim();
    if (clean.length === 0) {
      return this.paginationService.createEmptyConnection<Author>();
    }

    return this.paginationService.paginateQuery(
      {
        filter: () =>
          this.authorRepository
            .createQueryBuilder("author")
            .where(
              "(LOWER(author.name) LIKE :query OR LOWER(author.slug) LIKE :query)",
              { query: `%${clean.toLowerCase()}%` },
            ),
        load: async (ids) => this.authorRepository.findBy({ id: In(ids) }),
        sortKey: "author.name",
      },
      pagination,
    );
  }
}
