import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { SupervisorService } from "./supervisor.service";

/** Provides the service that runs command sequences, detaches processes, and waits. */
@Module({
  controllers: [],
  exports: [SupervisorService],
  imports: [ExecutionModule],
  providers: [SupervisorService],
})
export class SupervisorModule {}
