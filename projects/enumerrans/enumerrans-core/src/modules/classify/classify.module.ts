import { Module } from "@nestjs/common";

import { DivisorsModule } from "../divisors/divisors.module";
import { SievesModule } from "../sieves/sieves.module";

import { ClassifyService } from "./classify.service";

/**
 * Hosts the tag classification of each number from the range tables.
 */
@Module({
  controllers: [],
  exports: [ClassifyService],
  imports: [DivisorsModule, SievesModule],
  providers: [ClassifyService],
})
export class ClassifyModule {}
