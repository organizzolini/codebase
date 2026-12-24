import { Query, Resolver } from "@nestjs/graphql";

import { CatalogEntity } from "./catalog.entities";
import { CatalogService } from "./catalog.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the catalog query.
 */
@Resolver()
export class CatalogResolver {
  // 🏗 Dependency Injection

  constructor(private readonly catalogService: CatalogService) {}

  // 🔎 Queries

  /** Everything a query can name. */
  @Query(() => CatalogEntity, {
    description:
      "The attributes, groups, tags, fields, measures, metrics, OEIS sequences and views a query can name. A group's filters, with counts, come from the level query.",
    name: "catalog",
  })
  public catalog(): GraphQLData<CatalogEntity> {
    return this.catalogService.catalog();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
