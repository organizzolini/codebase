import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { HelmService } from "./helm.service";

/** Provides the service that runs `helm` through the execution service. */
@Module({
  controllers: [],
  exports: [HelmService],
  imports: [ExecutionModule],
  providers: [HelmService],
})
export class HelmModule {}
