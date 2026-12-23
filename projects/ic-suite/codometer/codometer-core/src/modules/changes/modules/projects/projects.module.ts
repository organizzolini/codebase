import { Module } from "@nestjs/common";

import { ProjectsService } from "./projects.service";

/**
 * Projects module: says which project of a tree holds a file.
 */
@Module({
  controllers: [],
  exports: [ProjectsService],
  imports: [],
  providers: [ProjectsService],
})
export class ProjectsModule {}
