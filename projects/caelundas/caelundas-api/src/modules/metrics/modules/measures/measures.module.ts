import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import { MeasuresService } from "./measures.service";
import { CatalogBuilderModule } from "./modules/catalog-builder/catalog-builder.module";

/**
 * Measures module: what can be counted and its unit, the catalog tables, and
 * how each aggregate and metric expression is evaluated.
 */
@Module({
  controllers: [],
  exports: [MeasuresService],
  imports: [
    TypeOrmModule.forFeature([Measure, Metric, MetricExpression]),
    CatalogBuilderModule,
  ],
  providers: [MeasuresService],
})
export class MeasuresModule {}
