import { Module } from "@nestjs/common";

import { MeandersHeadingsService } from "./meanders-headings.service";

/**
 * Reads a grouping: the level a path reaches, and the headings it answers.
 */
@Module({
  controllers: [],
  exports: [MeandersHeadingsService],
  imports: [],
  providers: [MeandersHeadingsService],
})
export class MeandersHeadingsModule {}
