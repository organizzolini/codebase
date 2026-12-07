import { Module } from "@nestjs/common";

import { ExecutionService } from "./execution.service";

/** Provides the one wrapper every project runs child processes through. */
@Module({
  controllers: [],
  exports: [ExecutionService],
  imports: [],
  providers: [ExecutionService],
})
export class ExecutionModule {}
