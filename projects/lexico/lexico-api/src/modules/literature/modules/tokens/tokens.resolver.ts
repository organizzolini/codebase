import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";

import { TokenConnectionType, TokenType } from "./token.entities";
import { TokensArguments } from "./tokens-arguments.entities";
import { TokensService } from "./tokens.service";

import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver for Tokens.
 */
@Resolver(() => TokenType)
export class TokensResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(TokensService)
    private readonly tokensService: TokensService,
    @Inject(LiteratureMappingService)
    private readonly mappingService: LiteratureMappingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔎 Queries

  /** Lists tokens for a line. */
  @Query(() => TokenConnectionType, { name: "tokens" })
  public async tokens(
    @Arguments() arguments_: TokensArguments,
  ): Promise<Connection<TokenType>> {
    const tokens = await this.tokensService.listTokensForLineConnection(
      arguments_.lineId,
      arguments_,
    );
    return this.graphqlServerService.mapConnection(tokens, (value) =>
      this.mappingService.toTokenType(value),
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
