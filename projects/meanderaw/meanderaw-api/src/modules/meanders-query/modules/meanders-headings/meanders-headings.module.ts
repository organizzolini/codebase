import { Module } from "@nestjs/common";

import { QueryLookupModule } from "../query-lookup/query-lookup.module";

import { MeandersHeadingsService } from "./meanders-headings.service";

/**
 * Reads a grouping: the level a path reaches, and the headings it answers.
 */
@Module({
  controllers: [],
  exports: [MeandersHeadingsService],
  imports: [QueryLookupModule],
  providers: [MeandersHeadingsService],
})
export class MeandersHeadingsModule {}
