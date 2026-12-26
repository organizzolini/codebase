import { Module } from "@nestjs/common";

import { ExecutionModule } from "../../../execution/execution.module";

import { NxExecutorService } from "./nx-executor.service";

/** Provides the service that runs a command-line tool as an Nx executor. */
@Module({
  controllers: [],
  exports: [NxExecutorService],
  imports: [ExecutionModule],
  providers: [NxExecutorService],
})
export class NxExecutorModule {}
