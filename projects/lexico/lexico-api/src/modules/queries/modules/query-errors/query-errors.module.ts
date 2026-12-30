import { Module } from "@nestjs/common";

import { QueryErrorsService } from "./query-errors.service";

/**
 * Query errors module: the refusals every query shares.
 */
@Module({
  controllers: [],
  exports: [QueryErrorsService],
  imports: [],
  providers: [QueryErrorsService],
})
export class QueryErrorsModule {}
