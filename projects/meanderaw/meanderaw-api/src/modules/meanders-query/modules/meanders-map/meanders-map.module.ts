import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "@codebase/persistence";

import { MeandersMapService } from "./meanders-map.service";

/**
 * Meanders map module: says where each attribute of a meander is stored.
 */
@Module({
  controllers: [],
  exports: [MeandersMapService],
  imports: [QuerySqlFilteringModule],
  providers: [MeandersMapService],
})
export class MeandersMapModule {}
