import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import { LiteratureService } from "./literature.service";
import { LiteratureMappingService } from "./modules/literature-mapping/literature-mapping.service";
import {
  LiteratureSearchResult,
  SearchLiteratureArguments,
} from "./modules/literature-search/literature-search.entities";

/**
 * GraphQL resolver for aggregated Literature search.
 */
@Resolver()
export class LiteratureResolver {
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

  /** Searches authors, texts, and lines together. */
  @Query(() => LiteratureSearchResult, { name: "searchLiterature" })
  public async searchLiterature(
    @Arguments() arguments_: SearchLiteratureArguments,
  ): Promise<LiteratureSearchResult> {
    const results = await this.literatureService.searchLiterature(
      arguments_.query,
      arguments_.authorId,
    );
    return Object.assign(new LiteratureSearchResult(), {
      authors: this.graphqlServerService.mapConnection(
        results.authors,
        (value) => this.mappingService.toAuthorType(value),
      ),
      lines: this.graphqlServerService.mapConnection(results.lines, (value) =>
        this.mappingService.toLineType(value),
      ),
      texts: this.graphqlServerService.mapConnection(results.texts, (value) =>
        this.mappingService.toTextType(value),
      ),
    });
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
