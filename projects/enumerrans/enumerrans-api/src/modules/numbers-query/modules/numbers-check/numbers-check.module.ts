import { Module } from "@nestjs/common";

import { NumbersCheckService } from "./numbers-check.service";

/**
 * Numbers check module: refuses a query no statement answers.
 */
@Module({
  controllers: [],
  exports: [NumbersCheckService],
  imports: [],
  providers: [NumbersCheckService],
})
export class NumbersCheckModule {}
