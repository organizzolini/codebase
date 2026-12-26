import { Module } from "@nestjs/common";

import { DivisorsModule } from "../divisors/divisors.module";

import { SievesService } from "./sieves.service";

/**
 * Hosts the passes that mark a whole range of numbers at once.
 */
@Module({
  controllers: [],
  exports: [SievesService],
  imports: [DivisorsModule],
  providers: [SievesService],
})
export class SievesModule {}
