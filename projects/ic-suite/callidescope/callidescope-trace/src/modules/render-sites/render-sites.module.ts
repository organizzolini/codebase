import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { RenderSitesService } from "./render-sites.service";

/** Provides render-template collection using JSX tag classification. */
@Module({
  controllers: [],
  exports: [RenderSitesService],
  imports: [TagsModule],
  providers: [RenderSitesService],
})
export class RenderSitesModule {}
