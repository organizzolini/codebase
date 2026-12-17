import { Inject } from "@nestjs/common";
import {
  Args as Arguments,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import { PaginationArguments } from "../../../pagination/pagination-arguments.entities";
import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../literature-relations/literature-relations.loader";
import { TokenConnectionType } from "../tokens/token.entities";

import {
  LinesArguments,
  SearchLinesArguments,
} from "./line-arguments.entities";
import { LineConnectionType, LineType } from "./line.entities";
import { LinesService } from "./lines.service";

import type { TokenType } from "../tokens/token.entities";
import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver for Lines.
 */
@Resolver(() => LineType)
export class LinesResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LinesService)
    private readonly linesService: LinesService,
    @Inject(LiteratureRelationsLoader)
    private readonly literatureRelationsLoader: LiteratureRelationsLoader,
    @Inject(LiteratureMappingService)
    private readonly mappingService: LiteratureMappingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔎 Queries

  /**
   * Lists lines with optional range bounds.
   */
  @Query(() => LineConnectionType, { name: "lines" })
  public async lines(
    @Arguments() arguments_: LinesArguments,
  ): Promise<Connection<LineType>> {
    const lines = await this.linesService.listLinesConnection(
      arguments_.textId,
      {
        endIndex: arguments_.range?.endIndex ?? null,
        startIndex: arguments_.range?.startIndex ?? null,
      },
      arguments_,
    );
    return this.graphqlServerService.mapConnection(lines, (value) =>
      this.mappingService.toLineType(value),
    );
  }

  /** Searches lines by content. */
  @Query(() => LineConnectionType, { name: "searchLines" })
  public async searchLines(
    @Arguments() arguments_: SearchLinesArguments,
  ): Promise<Connection<LineType>> {
    const lines = await this.linesService.searchLines(
      arguments_.query,
      arguments_.textId,
      arguments_,
    );
    return this.graphqlServerService.mapConnection(lines, (value) =>
      this.mappingService.toLineType(value),
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations

  /**
   * Pages a line's tokens in index order, loading every line's tokens on a page together.
   */
  @ResolveField(() => TokenConnectionType, { name: "tokens" })
  public async tokensForLine(
    @Parent() line: LineType,
    @Arguments() arguments_: PaginationArguments,
  ): Promise<Connection<TokenType>> {
    const tokens = await this.literatureRelationsLoader.tokensByLine.load({
      pagination: arguments_,
      parentId: line.id,
    });
    return this.graphqlServerService.mapConnection(tokens, (value) =>
      this.mappingService.toTokenType(value),
    );
  }
}
