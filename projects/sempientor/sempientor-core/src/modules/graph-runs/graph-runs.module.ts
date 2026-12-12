import { Module } from "@nestjs/common";

import { CheckpointerModule, ThreadModule } from "@codebase/inference";

import { GraphRunsService } from "./graph-runs.service";

/**
 * Registers the graph runs service over the `sempientor` checkpointer and the
 * thread reader that finds an unfinished run to resume.
 */
@Module({
  controllers: [],
  exports: [GraphRunsService],
  imports: [
    CheckpointerModule.forRoot({ project: "sempientor" }),
    ThreadModule.forRoot({ project: "sempientor" }),
  ],
  providers: [GraphRunsService],
})
export class GraphRunsModule {}
