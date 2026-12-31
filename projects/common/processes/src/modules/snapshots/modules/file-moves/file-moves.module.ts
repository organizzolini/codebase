import { Module } from "@nestjs/common";

import { ProjectMovesModule } from "../project-moves/project-moves.module";

import { FileMovesService } from "./file-moves.service";

/**
 * Provides where a branch moved each file.
 */
@Module({
  controllers: [],
  exports: [FileMovesService],
  imports: [ProjectMovesModule],
  providers: [FileMovesService],
})
export class FileMovesModule {}
