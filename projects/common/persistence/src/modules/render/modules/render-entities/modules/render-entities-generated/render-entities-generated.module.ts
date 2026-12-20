import { Module } from "@nestjs/common";

import { RenderEntitiesGeneratedService } from "./render-entities-generated.service";

/** Exposes generated graph edge lookup for decorated graph entities. */
@Module({
  controllers: [],
  exports: [RenderEntitiesGeneratedService],
  imports: [],
  providers: [RenderEntitiesGeneratedService],
})
export class RenderEntitiesGeneratedModule {}
