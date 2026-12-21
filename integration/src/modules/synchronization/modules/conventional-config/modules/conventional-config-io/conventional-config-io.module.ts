import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ConventionalConfigIoService } from "./conventional-config-io.service";

/** Provides I/O, parsing, and formatting operations for conventional-config synchronization. */
@Module({
  controllers: [],
  exports: [ConventionalConfigIoService],
  imports: [LoggerModule],
  providers: [ConventionalConfigIoService],
})
export class ConventionalConfigIoModule {}
