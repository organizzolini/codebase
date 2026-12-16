import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";
import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { MorphemizeService } from "./morphemize.service";

/**
 * Registers the morphemize service, which reads the lexicon through the
 * graph runs module.
 */
@Module({
  controllers: [],
  exports: [MorphemizeService],
  imports: [GraphRunsModule, SempientorDatabaseModule],
  providers: [MorphemizeService],
})
export class MorphemizeModule {}
