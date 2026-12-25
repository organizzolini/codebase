import { Module } from "@nestjs/common";

import { CodeModule, DrawingModule } from "@codebase/meanderaw-core";

import { MeandersResolver } from "./meanders.resolver";
import { MeandersService } from "./meanders.service";

/** Draws each meander a query returns, through `meanderaw-core`. */
@Module({
  controllers: [],
  exports: [MeandersService],
  imports: [CodeModule, DrawingModule],
  providers: [MeandersResolver, MeandersService],
})
export class MeandersModule {}
