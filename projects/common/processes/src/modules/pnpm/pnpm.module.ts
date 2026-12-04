import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { PnpmService } from "./pnpm.service";

/** Provides the service that runs `pnpm` through the execution service. */
@Module({
  controllers: [],
  exports: [PnpmService],
  imports: [ExecutionModule],
  providers: [PnpmService],
})
export class PnpmModule {}
