import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { FileImportModule } from "../file-import/file-import.module";

import { ReadDecompositionsModule } from "./modules/read-decompositions/read-decompositions.module";
import { MorphemizeService } from "./morphemize.service";

/**
 * Registers the morphemize service, which reads the lexicon through the
 * file import module.
 */
@Module({
  controllers: [],
  exports: [MorphemizeService],
  imports: [
    FileImportModule,
    SempientorDatabaseModule,
    ReadDecompositionsModule,
  ],
  providers: [MorphemizeService],
})
export class MorphemizeModule {}
