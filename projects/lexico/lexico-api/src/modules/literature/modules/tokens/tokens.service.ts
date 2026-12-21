import { Inject, Injectable } from "@nestjs/common";

import { TokenQueriesService } from "./modules/token-queries/token-queries.service";

import type { PaginationParameters } from "../../../pagination/pagination.types";
import type { Connection } from "@codebase/interface";
import type { Token } from "@codebase/lexico-db";

/**
 * Service for token listing.
 */
@Injectable()
export class TokensService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(TokenQueriesService)
    private readonly tokenQueriesService: TokenQueriesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Lists tokens for a line with Relay pagination.
   */
  public async listTokensForLineConnection(
    lineId: string,
    pagination?: PaginationParameters,
  ): Promise<Connection<Token>> {
    return this.tokenQueriesService.listTokensForLineConnection(
      lineId,
      pagination,
    );
  }
}
