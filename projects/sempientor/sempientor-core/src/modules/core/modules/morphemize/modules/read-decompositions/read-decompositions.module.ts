import { Module } from "@nestjs/common";

import { ReadDecompositionsService } from "./read-decompositions.service";

/**
 * Read decompositions module: a word's morphemes from its dictionary entry.
 */
@Module({
  controllers: [],
  exports: [ReadDecompositionsService],
  imports: [],
  providers: [ReadDecompositionsService],
})
export class ReadDecompositionsModule {}
