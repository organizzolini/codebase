import { Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";

import {
  EnumerransAttributeEntity,
  EnumerransAttributesEntity,
  EnumerransGroupingStepEntity,
} from "./attributes.entities";
import { AttributesService } from "./attributes.service";

import type {
  AttributeDefinition,
  AttributeDefinitions,
} from "./attributes.types";
import type { GraphQLData } from "@codebase/interface";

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
      "Every root, attribute and value a query can name, each value with its count of numbers and each grouping step with its buckets, the query's limits, and the measures, metrics and OEIS sequences.",
    name: "attributes",
  })
  public attributes(): AttributeDefinitions {
    return this.attributesService.findAll();
  }

  // 🖋️ Mutations

  // 🔗 Relations

  /** How many numbers hold a value. */
  @ResolveField("count")
  public async count(
    @Parent() { slug }: AttributeDefinition,
  ): Promise<null | number> {
    return this.attributesService.countOf(slug);
  }

  /** A number attribute's steps, their buckets read. */
  @ResolveField("groupingSteps")
  public async groupingSteps(
    @Parent() { groupingSteps }: AttributeDefinition,
  ): Promise<GraphQLData<EnumerransGroupingStepEntity>[] | null> {
    return this.attributesService.bucketed(groupingSteps);
  }

  /** Whether menus grey it out. */
  @ResolveField("isDisabled")
  public async isDisabled(
    @Parent() { slug }: AttributeDefinition,
  ): Promise<boolean> {
    return this.attributesService.isDisabled(slug);
  }
}
