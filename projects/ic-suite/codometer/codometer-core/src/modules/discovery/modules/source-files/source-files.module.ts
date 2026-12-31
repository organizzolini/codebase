import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SourceFilesService } from "./source-files.service";

/**
 * NestJS module that reads the files an analysis counts.
 */
@Module({
  controllers: [],
  exports: [SourceFilesService],
  imports: [LoggerModule],
  providers: [SourceFilesService],
})
export class SourceFilesModule {}
