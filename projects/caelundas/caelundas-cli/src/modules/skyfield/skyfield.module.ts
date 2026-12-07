import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";

import { SkyfieldCommand } from "./skyfield.command";
import { SkyfieldService } from "./skyfield.service";

/**
 * Ingests the stars and constellations caelundas-web's skyfield draws into
 * the caelundas database.
 */
@Module({
  controllers: [],
  exports: [SkyfieldCommand, SkyfieldService],
  imports: [LoggerModule, CaelundasDatabaseModule],
  providers: [SkyfieldCommand, SkyfieldService],
})
export class SkyfieldModule {}
