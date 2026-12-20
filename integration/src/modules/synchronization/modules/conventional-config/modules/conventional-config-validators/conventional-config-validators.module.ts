import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ConventionalConfigIoModule } from "../conventional-config-io/conventional-config-io.module";

import { ConventionalConfigValidatorsService } from "./conventional-config-validators.service";

/** Provides validation checks for conventional-config synchronization. */
@Module({
  controllers: [],
  exports: [ConventionalConfigValidatorsService],
  imports: [ConventionalConfigIoModule, LoggerModule],
  providers: [ConventionalConfigValidatorsService],
})
export class ConventionalConfigValidatorsModule {}
