import { Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";

import {
  EnumerransAttributeEntity,
  EnumerransAttributesEntity,
  EnumerransBucketEntity,
} from "./attributes.entities";
import { AttributesService } from "./attributes.service";

import type {
  AttributeDefinition,
  AttributeDefinitions,
} from "./attributes.types";

/**
 * Serves the attributes query, reading counts and buckets only when asked.
 */
@Resolver(() => EnumerransAttributeEntity)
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
  public attributes(): AttributeDefinitions {
    return this.attributesService.findAll();
  }

  // 🖋️ Mutations

  // 🔗 Relations

  /** A bucket set's values. */
  @ResolveField("buckets")
  public async buckets(
    @Parent() { slug }: AttributeDefinition,
  ): Promise<EnumerransBucketEntity[] | null> {
    return this.attributesService.bucketsOf(slug);
  }

  /** How many numbers hold a tag. */
  @ResolveField("count")
  public async count(
    @Parent() { slug }: AttributeDefinition,
  ): Promise<null | number> {
    return this.attributesService.countOf(slug);
  }

  /** Whether menus grey it out. */
  @ResolveField("isDisabled")
  public async isDisabled(
    @Parent() { slug }: AttributeDefinition,
  ): Promise<boolean> {
    return this.attributesService.isDisabled(slug);
  }
}
