import { Module } from "@nestjs/common";

import { CallableBreadthService } from "./callable-breadth.service";

/**
 * Provides the breadth measurement of each callable.
 */
@Module({
  controllers: [],
  exports: [CallableBreadthService],
  imports: [],
  providers: [CallableBreadthService],
})
export class CallableBreadthModule {}
