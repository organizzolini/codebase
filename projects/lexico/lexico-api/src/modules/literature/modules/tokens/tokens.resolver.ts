import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import { LiteratureService } from "../../literature.service";
import { TokenConnectionType } from "../connections/literature-connection.entities";
import { LiteratureMappingService } from "../mapping/literature-mapping.service";

import { TokenType } from "./token.entities";
import { TokensArguments } from "./tokens-arguments.entities";

import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver for Tokens.
 */
@Resolver(() => TokenType)
export class TokensResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LiteratureService)
    private readonly literatureService: LiteratureService,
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
    const tokens = await this.literatureService.listTokensForLineConnection(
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
