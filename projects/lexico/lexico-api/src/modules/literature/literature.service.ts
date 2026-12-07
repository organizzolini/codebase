import { Inject, Injectable } from "@nestjs/common";

import {
  Author,
  In,
  InjectRepository,
  Line,
  type Repository,
  Text,
  Token,
} from "@codebase/lexico-db";

import { LiteraturePaginationService } from "./modules/pagination/literature-pagination.service";

import type { PaginationArguments } from "../search/modules/search-arguments/pagination-arguments.entities";
import type { Connection } from "@codebase/interface";

/**
 * Service for author, text, line, and token literature resolution.
 */
@Injectable()
export class LiteratureService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Author)
    private readonly authorRepository: Repository<Author>,
    @InjectRepository(Line)
    private readonly lineRepository: Repository<Line>,
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    @InjectRepository(Token)
    private readonly tokenRepository: Repository<Token>,
    @Inject(LiteraturePaginationService)
    private readonly paginationService: LiteraturePaginationService,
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
   * Lists authors by name using Relay pagination.
   */
  public async listAuthorsConnection(
    pagination?: PaginationArguments,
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

  /**
   * Retrieves paginated lines for a text with optional range bounds.
   */
  public async listLinesConnection(
    textId: null | string | undefined,
    range: {
      endIndex?: null | number;
      startIndex?: null | number;
    },
    pagination?: PaginationArguments,
  ): Promise<Connection<Line>> {
    if (!textId) {
      return this.paginationService.createEmptyConnection<Line>();
    }

    return this.paginationService.paginateQuery(
      {
        filter: () => {
          const query = this.lineRepository
            .createQueryBuilder("line")
            .where("line.text_id = :textId", { textId });
          if (typeof range.startIndex === "number") {
            query.andWhere("line.index >= :startIndex", {
              startIndex: range.startIndex,
            });
          }
          if (typeof range.endIndex === "number") {
            query.andWhere("line.index <= :endIndex", {
              endIndex: range.endIndex,
            });
          }
          return query;
        },
        load: async (ids) =>
          this.lineRepository.find({
            relations: { author: true, text: true },
            where: { id: In(ids) },
          }),
        sortKey: "line.index",
      },
      pagination,
    );
  }

  /**
   * Lists texts using Relay pagination with the same author and parent text filters.
   */
  public async listTextsConnection(
    authorId?: null | string,
    parentTextId?: null | string,
    pagination?: PaginationArguments,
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

  /**
   * Lists tokens for a line with Relay pagination.
   */
  public async listTokensForLineConnection(
    lineId: string,
    pagination?: PaginationArguments,
  ): Promise<Connection<Token>> {
    return this.paginationService.paginateQuery(
      {
        filter: () =>
          this.tokenRepository
            .createQueryBuilder("token")
            .where("token.line_id = :lineId", { lineId }),
        load: async (ids) =>
          this.tokenRepository.find({
            relations: { author: true, line: true, text: true, word: true },
            where: { id: In(ids) },
          }),
        sortKey: "token.index",
      },
      pagination,
    );
  }

  /** Searches authors by name or slug with a simple substring filter. */
  public async searchAuthors(
    query: string,
    pagination?: PaginationArguments,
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

  /** Searches lines by content within a text or globally. */
  public async searchLines(
    query: string,
    textId?: null | string,
    pagination?: PaginationArguments,
  ): Promise<Connection<Line>> {
    const clean = query.trim();
    if (clean.length === 0) {
      return this.paginationService.createEmptyConnection<Line>();
    }

    return this.paginationService.paginateQuery(
      {
        filter: () => {
          const lines = this.lineRepository
            .createQueryBuilder("line")
            .where("LOWER(line.data) LIKE :query", {
              query: `%${clean.toLowerCase()}%`,
            });
          if (textId) {
            lines.andWhere("line.text_id = :textId", { textId });
          }
          return lines;
        },
        load: async (ids) => this.lineRepository.findBy({ id: In(ids) }),
        sortKey: "line.index",
      },
      pagination,
    );
  }

  /** Aggregates author, text, and line search hits into a single response. */
  public async searchLiterature(
    query: string,
    authorId?: null | string,
  ): Promise<{
    authors: Connection<Author>;
    lines: Connection<Line>;
    texts: Connection<Text>;
  }> {
    const clean = query.trim();
    const authors =
      clean.length === 0
        ? this.paginationService.createEmptyConnection<Author>()
        : await this.searchAuthors(clean);
    const texts =
      clean.length === 0
        ? this.paginationService.createEmptyConnection<Text>()
        : await this.searchTexts(clean, authorId);
    const lines =
      clean.length === 0
        ? this.paginationService.createEmptyConnection<Line>()
        : await this.searchLines(clean);

    return { authors, lines, texts };
  }

  /** Searches texts by title or slug with optional author filter. */
  public async searchTexts(
    query: string,
    authorId?: null | string,
    pagination?: PaginationArguments,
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
