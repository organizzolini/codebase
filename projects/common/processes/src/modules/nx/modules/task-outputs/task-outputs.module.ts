import { Module } from "@nestjs/common";

import { ExecutionModule } from "../../../execution/execution.module";

import { TaskOutputsService } from "./task-outputs.service";

/** Provides what an Nx plugin says of the files its tasks write. */
@Module({
  controllers: [],
  exports: [TaskOutputsService],
  imports: [ExecutionModule],
  providers: [TaskOutputsService],
})
export class TaskOutputsModule {}
