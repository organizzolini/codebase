import { Module } from "@nestjs/common";

import { GenerationService } from "./generation.service";

/**
 * TODO: Document the generation module.
 */
@Module({
  controllers: [],
  exports: [GenerationService],
  imports: [],
  providers: [GenerationService],
})
export class GenerationModule {}
