import { Module } from "@nestjs/common";

import { ProjectMovesModule } from "@codebase/processes";

import { ProjectsService } from "./projects.service";

/**
 * Projects module: says which project of a tree holds a file.
 */
@Module({
  controllers: [],
  exports: [ProjectsService],
  imports: [ProjectMovesModule],
  providers: [ProjectsService],
})
export class ProjectsModule {}
