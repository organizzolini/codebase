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
import { TextConnectionType } from "../texts/texts.entities";

import {
  AuthorArguments,
  SearchAuthorsArguments,
} from "./author-argument.entities";
import { AuthorConnectionType, AuthorType } from "./author.entities";
import { AuthorsService } from "./authors.service";

import type { TextType } from "../texts/texts.entities";
import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver for Authors.
 */
@Resolver(() => AuthorType)
export class AuthorsResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AuthorsService)
    private readonly authorsService: AuthorsService,
    @Inject(LiteratureRelationsLoader)
    private readonly literatureRelationsLoader: LiteratureRelationsLoader,
    @Inject(LiteratureMappingService)
    private readonly mappingService: LiteratureMappingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔎 Queries

  /**
   * Finds an author by ID or slug.
   */
  @Query(() => AuthorType, { name: "author", nullable: true })
  public async author(
    @Arguments() arguments_: AuthorArguments,
  ): Promise<AuthorType | null> {
    const resolvedId = arguments_.lookup?.id ?? arguments_.id;
    const resolvedSlug = arguments_.lookup?.slug ?? arguments_.slug;

    if (!resolvedId && !resolvedSlug) {
      return null;
    }

    const author = await this.authorsService.findAuthorByLookup(
      resolvedId,
      resolvedSlug,
    );
    return author === null ? null : this.mappingService.toAuthorType(author);
  }

  /**
   * Lists authors with Relay pagination.
   */
  @Query(() => AuthorConnectionType, { name: "authors" })
  public async authors(
    @Arguments() arguments_: PaginationArguments,
  ): Promise<Connection<AuthorType>> {
    return this.graphqlServerService.mapConnection(
      await this.authorsService.listAuthorsConnection(arguments_),
      (value) => this.mappingService.toAuthorType(value),
    );
  }

  /**
   * Pages an author's texts in title order. The texts of every author in a
   * response are loaded together.
   */
  @ResolveField(() => TextConnectionType, { name: "texts" })
  public async resolveAuthorTexts(
    @Parent() author: AuthorType,
    @Arguments() arguments_: PaginationArguments,
  ): Promise<Connection<TextType>> {
    const texts = await this.literatureRelationsLoader.textsByAuthor.load({
      pagination: arguments_,
      parentId: author.id,
    });
    return this.graphqlServerService.mapConnection(texts, (value) =>
      this.mappingService.toTextType(value),
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations

  /** Searches authors by name or slug. */
  @Query(() => AuthorConnectionType, { name: "searchAuthors" })
  public async searchAuthors(
    @Arguments() arguments_: SearchAuthorsArguments,
  ): Promise<Connection<AuthorType>> {
    return this.graphqlServerService.mapConnection(
      await this.authorsService.searchAuthors(arguments_.query, arguments_),
      (value) => this.mappingService.toAuthorType(value),
    );
  }
}
