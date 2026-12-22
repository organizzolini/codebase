import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";

import { SkyfieldRowsModule } from "./modules/skyfield-rows/skyfield-rows.module";
import { SkyfieldSourcesModule } from "./modules/skyfield-sources/skyfield-sources.module";
import { SkyfieldCommand } from "./skyfield.command";
import { SkyfieldService } from "./skyfield.service";

/**
 * Ingests the stars and constellations caelundas-web's skyfield draws into
 * the caelundas database.
 */
@Module({
  controllers: [],
  exports: [SkyfieldCommand, SkyfieldService],
  imports: [
    LoggerModule,
    CaelundasDatabaseModule,
    SkyfieldRowsModule,
    SkyfieldSourcesModule,
  ],
  providers: [SkyfieldCommand, SkyfieldService],
})
export class SkyfieldModule {}
