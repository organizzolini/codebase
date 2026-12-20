import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  Line,
  type Repository,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../../../pagination/pagination.service";

import type { PaginationParameters } from "../../../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";

/** Searches classical literature lines by substring content. */
@Injectable()
export class LineQueriesService {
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
