import { Module } from "@nestjs/common";

import { MeandersCheckService } from "./meanders-check.service";

/**
 * Meanders check module: refuses a filter no statement answers.
 */
@Module({
  controllers: [],
  exports: [MeandersCheckService],
  imports: [],
  providers: [MeandersCheckService],
})
export class MeandersCheckModule {}
