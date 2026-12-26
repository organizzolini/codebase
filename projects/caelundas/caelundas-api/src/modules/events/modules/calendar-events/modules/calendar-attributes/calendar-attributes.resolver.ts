import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FilteringInput } from "@codebase/interface";

import { ATTRIBUTES_FILTERING_DESCRIPTION } from "../../calendar-events.constants";

import { CaelundasAttributesEntity } from "./calendar-attributes.entities";
import { CalendarAttributesService } from "./calendar-attributes.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the attributes query over the Caelundas database.
 */
@Resolver()
export class CalendarAttributesResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly calendarAttributesService: CalendarAttributesService,
  ) {}

  // 🔎 Queries

  /** Everything a query can name. */
  @Query(() => CaelundasAttributesEntity, {
    description:
      "Every root, then every attribute, then every value a query can name, each value counting the events that meet filtering, with the query's limits and metrics.",
    name: "attributes",
  })
  public async attributes(
    @Arguments("filtering", {
      description: ATTRIBUTES_FILTERING_DESCRIPTION,
      nullable: true,
      type: () => FilteringInput,
    })
    filtering?: GraphQLData<FilteringInput> | null,
  ): Promise<GraphQLData<CaelundasAttributesEntity>> {
    return this.calendarAttributesService.read(filtering);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
