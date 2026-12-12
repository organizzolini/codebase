import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { ResumableLinesService } from "./resumable-lines.service";

/**
 * Registers the resumable lines service over the sempientor database
 * connection that holds the checkpoints.
 */
@Module({
  controllers: [],
  exports: [ResumableLinesService],
  imports: [SempientorDatabaseModule],
  providers: [ResumableLinesService],
})
export class ResumableLinesModule {}
