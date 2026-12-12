import { Module } from "@nestjs/common";

import { PatternsService } from "./patterns.service";

/**
 * Provides matching of directories against the patterns a generator's instances use.
 */
@Module({
  controllers: [],
  exports: [PatternsService],
  imports: [],
  providers: [PatternsService],
})
export class PatternsModule {}
