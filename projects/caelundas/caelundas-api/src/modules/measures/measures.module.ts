import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import { MeasuresService } from "./measures.service";

/**
 * Measures module: what can be counted and its unit, the catalog tables and
 * the registry of how each aggregate is computed.
 */
@Module({
  controllers: [],
  exports: [MeasuresService],
  imports: [TypeOrmModule.forFeature([Measure, Metric, MetricExpression])],
  providers: [MeasuresService],
})
export class MeasuresModule {}
