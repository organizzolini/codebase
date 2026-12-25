import { Inject } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";

import { Attributes } from "@codebase/interface/attributes";

import { ATTRIBUTES_QUERY_DESCRIPTION } from "./attributes.constants";
import { AttributesService } from "./attributes.service";

import type { GraphQLData } from "@codebase/interface";

/** Serves everything a meander query can name. */
@Resolver(() => Attributes)
export class AttributesResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
  ) {}

  // 🔎 Queries

  /** The attributes and limits. */
  @Query(() => Attributes, {
    description: ATTRIBUTES_QUERY_DESCRIPTION,
    name: "attributes",
  })
  async attributes(): Promise<GraphQLData<Attributes>> {
    return this.attributesService.findAll();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
