import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { ProcessSupervisorService } from "./process-supervisor.service";

/** Provides the service that runs command sequences, detaches processes, and waits. */
@Module({
  controllers: [],
  exports: [ProcessSupervisorService],
  imports: [ExecutionModule],
  providers: [ProcessSupervisorService],
})
export class ProcessSupervisorModule {}
