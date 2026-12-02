import { Module } from "@nestjs/common";

import { ResearchService } from "./research.service";

/** Owns the SearxNG research that feeds the reference document. */
@Module({
  controllers: [],
  exports: [ResearchService],
  imports: [],
  providers: [ResearchService],
})
export class ResearchModule {}
