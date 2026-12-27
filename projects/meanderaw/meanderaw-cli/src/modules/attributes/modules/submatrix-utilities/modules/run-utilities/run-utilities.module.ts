import { Module } from "@nestjs/common";

import { RunUtilitiesService } from "./run-utilities.service";

/**
 * Provides and exports RunUtilitiesService, which evaluates the longest
 * horizontal and vertical runs of ink.
 */
@Module({
  controllers: [],
  exports: [RunUtilitiesService],
  imports: [],
  providers: [RunUtilitiesService],
})
export class RunUtilitiesModule {}
