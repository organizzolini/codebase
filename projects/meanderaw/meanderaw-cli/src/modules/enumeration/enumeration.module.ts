import { Module } from "@nestjs/common";

import { SymmetryModule, TileModule } from "@codebase/meanderaw-core";

import { EnumerationService } from "./enumeration.service";
import { TileEnumerationService } from "./tile-enumeration.service";

/**
 * Wires the walk over the lattice's unit space, folding tiles by symmetry class.
 */
@Module({
  controllers: [],
  exports: [EnumerationService, TileEnumerationService],
  imports: [SymmetryModule, TileModule],
  providers: [EnumerationService, TileEnumerationService],
})
export class EnumerationModule {}
