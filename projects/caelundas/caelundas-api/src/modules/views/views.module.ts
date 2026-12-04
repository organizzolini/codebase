import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { TagsModule } from "../tags/tags.module";

import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

/**
 * Views module: the saved named queries the View strip offers, resolved
 * against the tags the data has.
 */
@Module({
  controllers: [],
  exports: [ViewsService],
  imports: [EventsModule, TagsModule],
  providers: [ViewsResolver, ViewsService],
})
export class ViewsModule {}
