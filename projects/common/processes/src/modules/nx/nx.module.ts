import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { NxService } from "./nx.service";

/** Provides the service that runs Nx with `node`. */
@Module({
  controllers: [],
  exports: [NxService],
  imports: [ExecutionModule],
  providers: [NxService],
})
export class NxModule {}
