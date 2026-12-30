import { Module } from "@nestjs/common";

import { ExecutionModule } from "@codebase/processes";

import { IgnoredFilesService } from "./ignored-files.service";

/** Provides which files git or Nx ignores. */
@Module({
  controllers: [],
  exports: [IgnoredFilesService],
  imports: [ExecutionModule],
  providers: [IgnoredFilesService],
})
export class IgnoredFilesModule {}
