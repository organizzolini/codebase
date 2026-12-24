import { Inject } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";

import { DictionaryCatalogEntity } from "./catalog.entities";
import { CatalogService } from "./catalog.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dictionary catalog query.
 */
@Resolver()
export class CatalogResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(CatalogService) private readonly catalogService: CatalogService,
  ) {}

  // 🔎 Queries

  /** Everything a dictionary query can name. */
  @Query(() => DictionaryCatalogEntity, {
    description:
      "The attributes, their options, and the sorts and limits of a dictionary query.",
    name: "dictionaryCatalog",
  })
  public dictionaryCatalog(): GraphQLData<DictionaryCatalogEntity> {
    return this.catalogService.catalog();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
