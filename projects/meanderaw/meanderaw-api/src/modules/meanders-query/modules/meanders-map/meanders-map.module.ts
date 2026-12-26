import { Module } from "@nestjs/common";

import { MeandersMapService } from "./meanders-map.service";

/**
 * Meanders map module: says where each attribute of a meander is stored.
 */
@Module({
  controllers: [],
  exports: [MeandersMapService],
  imports: [],
  providers: [MeandersMapService],
})
export class MeandersMapModule {}
