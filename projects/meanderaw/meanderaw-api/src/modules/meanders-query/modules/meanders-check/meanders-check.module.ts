import { Module } from "@nestjs/common";

import { QueryLookupModule } from "../query-lookup/query-lookup.module";

import { MeandersCheckService } from "./meanders-check.service";

/**
 * Meanders check module: refuses a filter no statement answers.
 */
@Module({
  controllers: [],
  exports: [MeandersCheckService],
  imports: [QueryLookupModule],
  providers: [MeandersCheckService],
})
export class MeandersCheckModule {}
