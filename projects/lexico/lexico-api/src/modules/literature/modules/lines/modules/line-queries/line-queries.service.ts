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
    return this.paginationService.paginateSearch(
      {
        columns: ["line.data"],
        load: async (ids) => this.lineRepository.findBy({ id: In(ids) }),
        parent: { id: textId, key: "line.text_id" },
        rows: () => this.lineRepository.createQueryBuilder("line"),
        sortKey: "line.index",
      },
      query,
      pagination,
    );
  }
}
