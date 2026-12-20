import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderGroupTreeService } from "./meander-group-tree.service";

/**
 * Resolves grouping levels against shape fields and the characteristic catalog,
 * and nests flat counted key paths into ordered group trees.
 */
@Module({
  controllers: [],
  exports: [MeanderGroupTreeService],
  imports: [MeanderawDatabaseModule],
  providers: [MeanderGroupTreeService],
})
export class MeanderGroupTreeModule {}
