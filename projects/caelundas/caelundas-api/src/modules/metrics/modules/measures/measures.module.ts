import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import { MeasuresService } from "./measures.service";
import { CatalogBuilderModule } from "./modules/catalog-builder/catalog-builder.module";
import { MeasureRegistryModule } from "./modules/measure-registry/measure-registry.module";

/**
 * Measures module: what can be counted and its unit, the catalog tables and
 * the registry of how each aggregate is computed.
 */
@Module({
  controllers: [],
  exports: [MeasureRegistryModule, MeasuresService],
  imports: [
    TypeOrmModule.forFeature([Measure, Metric, MetricExpression]),
    MeasureRegistryModule,
    CatalogBuilderModule,
  ],
  providers: [MeasuresService],
})
export class MeasuresModule {}
