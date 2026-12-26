import { Module } from "@nestjs/common";

import {
  SempientorPlaceAxesModule,
  SempientorProbeExpressionsModule,
  SempientorReduceDomainModule,
} from "@codebase/sempientor-core";

import { ReduceCommand } from "./reduce.command";

/**
 * Registers the `reduce` command over the reduce domain service. Like a probe it
 * calls no model but reads `OPENROUTER_EMBEDDING_MODEL` on first use, never at boot.
 */
@Module({
  controllers: [],
  exports: [ReduceCommand],
  imports: [
    SempientorReduceDomainModule,
    SempientorPlaceAxesModule,
    SempientorProbeExpressionsModule,
  ],
  providers: [ReduceCommand],
})
export class ReduceModule {}
