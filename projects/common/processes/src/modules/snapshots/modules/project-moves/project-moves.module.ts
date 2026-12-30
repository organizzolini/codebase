import { Module } from "@nestjs/common";

import { ProjectMovesService } from "./project-moves.service";

/**
 * Project moves module: says where a branch moved each project and file.
 */
@Module({
  controllers: [],
  exports: [ProjectMovesService],
  imports: [],
  providers: [ProjectMovesService],
})
export class ProjectMovesModule {}
