import { Module } from "@nestjs/common";

import { RequestsModule } from "../../../requests/requests.module";
import { NumbersMapModule } from "../numbers-map/numbers-map.module";

import { NumbersCheckService } from "./numbers-check.service";

/**
 * Numbers check module: refuses a query no statement answers.
 */
@Module({
  controllers: [],
  exports: [NumbersCheckService],
  imports: [NumbersMapModule, RequestsModule],
  providers: [NumbersCheckService],
})
export class NumbersCheckModule {}
