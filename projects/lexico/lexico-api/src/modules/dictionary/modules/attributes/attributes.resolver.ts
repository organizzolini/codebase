import { Inject } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";

import { DictionaryAttributesEntity } from "./attributes.entities";
import { AttributesService } from "./attributes.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the attributes query.
 */
@Resolver()
export class AttributesResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
  ) {}

  // 🔎 Queries

  /** Everything a dictionary query can name. */
  @Query(() => DictionaryAttributesEntity, {
    description:
      "Every root, attribute and value a dictionary query can name, its limits, and no metrics.",
    name: "attributes",
  })
  public attributes(): GraphQLData<DictionaryAttributesEntity> {
    return this.attributesService.findAll();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
