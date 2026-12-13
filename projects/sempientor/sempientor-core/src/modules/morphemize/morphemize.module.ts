import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { GraphRunsModule } from "../graph-runs/graph-runs.module";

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
