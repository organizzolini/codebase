import { Module } from "@nestjs/common";

import { SievesService } from "./sieves.service";

/**
 * Hosts the passes that mark a whole range of numbers at once.
 */
@Module({
  controllers: [],
  exports: [SievesService],
  imports: [],
  providers: [SievesService],
})
export class SievesModule {}
