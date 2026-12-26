import { Module } from "@nestjs/common";

import { VectorsService } from "./vectors.service";

/**
 * Vectors module: the text embedded, and vectors as literals.
 */
@Module({
  controllers: [],
  exports: [VectorsService],
  imports: [],
  providers: [VectorsService],
})
export class VectorsModule {}
