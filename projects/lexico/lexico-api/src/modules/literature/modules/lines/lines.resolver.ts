import { Inject } from "@nestjs/common";
import {
  Args as Arguments,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import { PaginationArguments } from "../../../search/modules/search-arguments/pagination-arguments.entities";
import { LiteratureService } from "../../literature.service";
import {
  LineConnectionType,
  TokenConnectionType,
} from "../connections/literature-connection.entities";
import { LiteratureMappingService } from "../mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../relations/literature-relations.loader";
import { SearchLinesArguments } from "../search/search-lines-arguments.entities";

import { LinesArguments } from "./line-arguments.entities";
import { LineType } from "./line.entities";

import type { TokenType } from "../tokens/token.entities";
import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver for Lines.
 */
@Resolver(() => LineType)
export class LinesResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LiteratureService)
    private readonly literatureService: LiteratureService,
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
    const lines = await this.literatureService.listLinesConnection(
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
    const lines = await this.literatureService.searchLines(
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
