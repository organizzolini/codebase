import { Module } from "@nestjs/common";

import { CallablesModule } from "../callables/callables.module";
import { TagsModule } from "../tags/tags.module";

import { RenderSitesService } from "./render-sites.service";

/** Provides render-template collection using JSX tag classification. */
@Module({
  controllers: [],
  exports: [RenderSitesService],
  imports: [CallablesModule, TagsModule],
  providers: [RenderSitesService],
})
export class RenderSitesModule {}
