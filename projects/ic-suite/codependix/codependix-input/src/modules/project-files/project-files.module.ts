import { Module } from "@nestjs/common";

import { ProjectFilesService } from "./project-files.service";

/** Provides the listing of a project's files and the graph of their imports. */
@Module({
  controllers: [],
  exports: [ProjectFilesService],
  imports: [],
  providers: [ProjectFilesService],
})
export class ProjectFilesModule {}
