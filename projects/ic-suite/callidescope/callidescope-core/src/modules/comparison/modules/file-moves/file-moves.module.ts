import { Module } from "@nestjs/common";

import { ProjectMovesModule } from "@codebase/processes";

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
