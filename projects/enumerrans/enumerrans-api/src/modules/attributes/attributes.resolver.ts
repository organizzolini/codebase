import { Query, Resolver } from "@nestjs/graphql";

import { EnumerransAttributesEntity } from "./attributes.entities";
import { AttributesService } from "./attributes.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the attributes query.
 */
@Resolver(() => EnumerransAttributesEntity)
export class AttributesResolver {
  // 🏗 Dependency Injection

  constructor(private readonly attributesService: AttributesService) {}

  // 🔎 Queries

  /** Everything a query can name. */
  @Query(() => EnumerransAttributesEntity, {
    description:
      "Every tag, bucket set and field a query can name, each tag with its count of numbers and each bucket set with its buckets, the query's limits, and the measures, metrics and OEIS sequences.",
    name: "attributes",
  })
  public async attributes(): Promise<GraphQLData<EnumerransAttributesEntity>> {
    return this.attributesService.findAll();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
