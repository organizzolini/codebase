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
import {
  LineConnectionType,
  type LineType,
  TextLinesArguments,
} from "../lines/modules/line-queries/line-queries.entities";
import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../literature-relations/literature-relations.loader";

import {
  SearchTextsArguments,
  TextArguments,
  TextConnectionType,
  TextsArguments,
  TextType,
} from "./modules/text-queries/text-queries.entities";
import { TextsService } from "./texts.service";

import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver for Texts.
 */
@Resolver(() => TextType)
export class TextsResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(TextsService)
    private readonly textsService: TextsService,
    @Inject(LiteratureRelationsLoader)
    private readonly literatureRelationsLoader: LiteratureRelationsLoader,
    @Inject(LiteratureMappingService)
    private readonly mappingService: LiteratureMappingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔎 Queries

  /**
   * Pages the child texts under the current text, ordered like the `texts`
   * query. The children of every text in a response are loaded together.
   */
  @ResolveField(() => TextConnectionType, { name: "childTexts" })
  public async childTexts(
    @Parent() text: TextType,
    @Arguments() arguments_: PaginationArguments,
  ): Promise<Connection<TextType>> {
    const childTexts =
      await this.literatureRelationsLoader.childTextsByParent.load({
        pagination: arguments_,
        parentId: text.id,
      });
    return this.graphqlServerService.mapConnection(childTexts, (value) =>
      this.mappingService.toTextType(value),
    );
  }

  /**
   * Pages a text's lines in index order, loading every text's lines in a response together.
   */
  @ResolveField(() => LineConnectionType, { name: "lines" })
  public async linesForText(
    @Parent() text: TextType,
    @Arguments() arguments_: TextLinesArguments,
  ): Promise<Connection<LineType>> {
    const lines = await this.literatureRelationsLoader.linesByText.load({
      pagination: arguments_,
      parentId: text.id,
    });
    return this.graphqlServerService.mapConnection(lines, (value) =>
      this.mappingService.toLineType(value),
    );
  }

  /**
   * Resolves a nested text's parent: a joined parent, even null, is used as is; otherwise it is loaded with the response's other parents.
   */
  @ResolveField(() => TextType, { name: "parentText", nullable: true })
  public async parentText(@Parent() text: TextType): Promise<null | TextType> {
    if (text.parentText !== undefined) {
      return text.parentText;
    }

    const parent = await this.literatureRelationsLoader.parentTextByText.load(
      text.id,
    );
    return (
      this.graphqlServerService.mapNullableRelation(parent, (value) =>
        this.mappingService.toTextType(value),
      ) ?? null
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations

  /** Searches texts by title or slug. */
  @Query(() => TextConnectionType, { name: "searchTexts" })
  public async searchTexts(
    @Arguments() arguments_: SearchTextsArguments,
  ): Promise<Connection<TextType>> {
    const texts = await this.textsService.searchTexts(
      arguments_.query,
      arguments_.authorId,
      arguments_,
    );
    return this.graphqlServerService.mapConnection(texts, (value) =>
      this.mappingService.toTextType(value),
    );
  }

  /**
   * Finds a text by ID or slug.
   */
  @Query(() => TextType, { name: "text", nullable: true })
  public async text(
    @Arguments() arguments_: TextArguments,
  ): Promise<null | TextType> {
    const resolvedId = arguments_.lookup?.id ?? arguments_.id;
    const resolvedSlug = arguments_.lookup?.slug ?? arguments_.slug;

    if (!resolvedId && !resolvedSlug) {
      return null;
    }

    const text = await this.textsService.findTextByLookup(
      resolvedId,
      resolvedSlug,
    );
    return text === null ? null : this.mappingService.toTextType(text);
  }

  /** Lists texts with optional author and parent filters. */
  @Query(() => TextConnectionType, { name: "texts" })
  public async texts(
    @Arguments() arguments_: TextsArguments,
  ): Promise<Connection<TextType>> {
    const texts = await this.textsService.listTextsConnection(
      arguments_.authorId,
      arguments_.parentTextId,
      arguments_,
    );
    return this.graphqlServerService.mapConnection(texts, (value) =>
      this.mappingService.toTextType(value),
    );
  }
}
