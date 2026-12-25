import { Inject } from "@nestjs/common";
import {
  Args as Arguments,
  Int,
  Parent,
  ResolveField,
  Resolver,
} from "@nestjs/graphql";

import { DEFAULT_SVG_REPEATS } from "./meanders.constants";
import { MeanderEntity } from "./meanders.entities";
import { MeandersService } from "./meanders.service";

import type { GraphQLData } from "@codebase/interface";

/** Resolves what a meander draws. */
@Resolver(() => MeanderEntity)
export class MeandersResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MeandersService)
    private readonly meandersService: MeandersService,
  ) {}

  // 🔎 Queries

  // 🖋️ Mutations

  // 🔗 Relations

  /** The drawing, rendered only for a meander whose query selects it. */
  @ResolveField(() => String, {
    description:
      "The meander's drawing as an SVG document, rendered on request from its Code, its tile repeated `repeats` times across (1 to 24).",
    name: "svg",
  })
  svg(
    @Parent() meander: GraphQLData<MeanderEntity>,
    @Arguments("repeats", {
      defaultValue: DEFAULT_SVG_REPEATS,
      description: "How many times the tile repeats across, from 1 to 24.",
      type: () => Int,
    })
    repeats: number,
  ): string {
    return this.meandersService.draw(meander, repeats);
  }
}
