import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareDatabaseService } from "./software-database.service";

/** Provides the software database installer. */
@Module({
  controllers: [],
  exports: [SoftwareDatabaseService],
  imports: [LoggerModule, ProcessesModule],
  providers: [SoftwareDatabaseService],
})
export class SoftwareDatabaseModule {}
