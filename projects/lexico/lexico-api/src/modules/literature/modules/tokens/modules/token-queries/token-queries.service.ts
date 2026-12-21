import { Inject, Injectable } from "@nestjs/common";

import {
  In,
  InjectRepository,
  type Repository,
  Token,
} from "@codebase/lexico-db";

import { PaginationService } from "../../../../../pagination/pagination.service";

import type { PaginationParameters } from "../../../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";

/** Pages tokens of a line in index order with their relations loaded. */
@Injectable()
export class TokenQueriesService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Token)
    private readonly tokenRepository: Repository<Token>,
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Lists tokens for a line with Relay pagination. */
  public async listTokensForLineConnection(
    lineId: string,
    pagination?: PaginationParameters,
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
}
