import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { MainTipModule } from "../../../main-tip/main-tip.module";

import { LandReleaseCommand } from "./land-release.command";
import { LandReleaseService } from "./land-release.service";

/** Provides the command that lands release commits on the current `main`. */
@Module({
  controllers: [],
  exports: [LandReleaseCommand, LandReleaseService],
  imports: [LoggerModule, MainTipModule, ProcessesModule],
  providers: [LandReleaseCommand, LandReleaseService],
})
export class LandReleaseModule {}
