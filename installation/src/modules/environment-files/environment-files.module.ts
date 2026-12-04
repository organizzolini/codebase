import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { EnvironmentFilesCommand } from "./environment-files.command";
import { EnvironmentFilesService } from "./environment-files.service";

/** Provides the command that creates a `.env` from every `.env.default`. */
@Module({
  controllers: [],
  exports: [EnvironmentFilesCommand, EnvironmentFilesService],
  imports: [LoggerModule, ProcessesModule],
  providers: [EnvironmentFilesCommand, EnvironmentFilesService],
})
export class EnvironmentFilesModule {}
