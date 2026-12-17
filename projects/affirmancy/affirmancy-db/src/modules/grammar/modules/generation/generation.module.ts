import { Module } from "@nestjs/common";

import { GenerationService } from "./generation.service";

/** Owns the affirmations table and the service that stores passing texts. */
@Module({
  controllers: [],
  exports: [GenerationService],
  imports: [],
  providers: [GenerationService],
})
export class GenerationModule {}
