import { Module } from "@nestjs/common";

import { EntriesService } from "./entries.service";

/**
 * Entries module: reads what a side of a branch holds at a path.
 */
@Module({
  controllers: [],
  exports: [EntriesService],
  imports: [],
  providers: [EntriesService],
})
export class EntriesModule {}
