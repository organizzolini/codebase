import { Module } from "@nestjs/common";

import { MeasureSqlService } from "./measure-sql.service";

/**
 * Measure SQL module: compiles measures and distinct counts to SQL over events.
 */
@Module({
  controllers: [],
  exports: [MeasureSqlService],
  imports: [],
  providers: [MeasureSqlService],
})
export class MeasureSqlModule {}
