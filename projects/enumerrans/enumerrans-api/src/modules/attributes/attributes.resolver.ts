import { Query, Resolver } from "@nestjs/graphql";

import {
  CatalogEntity,
  EnumerransAttributesEntity,
} from "./attributes.entities";
import { AttributesService } from "./attributes.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the attributes query, and the catalog query it replaces.
 */
@Resolver(() => EnumerransAttributesEntity)
export class AttributesResolver {
  // 🏗 Dependency Injection

  constructor(private readonly attributesService: AttributesService) {}

  // 🔎 Queries

  /** Everything a query can name. */
  @Query(() => EnumerransAttributesEntity, {
    description:
      "Every tag, bucket set and field a query can name, each tag with its count of numbers and each bucket set with its buckets, the query's limits, and the measures, metrics, OEIS sequences and views.",
    name: "attributes",
  })
  public async attributes(): Promise<GraphQLData<EnumerransAttributesEntity>> {
    return this.attributesService.findAll();
  }

  /** Everything a query can name. */
  @Query(() => CatalogEntity, {
    description:
      "The attributes, groups, tags, fields, measures, metrics, OEIS sequences and views a query can name. A group's filters, with counts, come from the level query.",
    name: "catalog",
  })
  public catalog(): GraphQLData<CatalogEntity> {
    return this.attributesService.catalog();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
