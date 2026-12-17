import { Module } from "@nestjs/common";

import { RenderingModule } from "../rendering/rendering.module";

import { GenerationService } from "./generation.service";
import { ParentModule } from "./modules/parent/parent.module";

/**
 * Provides the generator runtime that renders a template tree onto disk.
 */
@Module({
  controllers: [],
  exports: [GenerationService, ParentModule],
  imports: [ParentModule, RenderingModule],
  providers: [GenerationService],
})
export class GenerationModule {}
