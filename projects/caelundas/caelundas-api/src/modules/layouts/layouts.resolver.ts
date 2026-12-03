import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { LayoutsService } from "./layouts.service";
import { WindowsArguments } from "./modules/windows/windows-arguments.entities";
import { WindowsEntity } from "./modules/windows/windows.entities";

/**
 * Serves the windows query.
 */
@Resolver()
export class LayoutsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LayoutsService) private readonly layoutsService: LayoutsService,
  ) {}

  // 🔎 Queries

  /**
   * The days a layout shows and the period to read events for.
   */
  @Query(() => WindowsEntity, {
    description:
      "The days a calendar view or a timeline scale shows around a day, and the period of events to read for them, a day wider either side: pass it to events and facets so only the span the view draws is read.",
    name: "windows",
  })
  public windows(@Arguments() args: WindowsArguments): WindowsEntity {
    return this.layoutsService.findWindows(args);
  }
  // 🖋️ Mutations
  // 🔗 Relations
}
