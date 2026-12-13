import { Module } from "@nestjs/common";

import { ClassifyService } from "./classify.service";

/**
 * Hosts the tag classification of each number from the range tables.
 */
@Module({
  controllers: [],
  exports: [ClassifyService],
  imports: [],
  providers: [ClassifyService],
})
export class ClassifyModule {}
