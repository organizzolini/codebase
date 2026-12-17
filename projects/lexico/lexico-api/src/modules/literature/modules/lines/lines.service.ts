import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  Line,
  type Repository,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../pagination/pagination.service";

import type { PaginationParameters } from "../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";

/**
 * Service for line listing and search.
 */
@Injectable()
export class LinesService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Line)
    private readonly lineRepository: Repository<Line>,
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Retrieves paginated lines for a text with optional range bounds.
   */
  public async listLinesConnection(
    textId: null | string | undefined,
    range: {
      endIndex?: null | number;
      startIndex?: null | number;
    },
    pagination?: PaginationParameters,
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

  /** Searches lines by content within a text or globally. */
  public async searchLines(
    query: string,
    textId?: null | string,
    pagination?: PaginationParameters,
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
}
