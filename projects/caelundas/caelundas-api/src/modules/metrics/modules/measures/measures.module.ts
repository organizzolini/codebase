import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import { MeasuresService } from "./measures.service";
import { CatalogBuilderService } from "./modules/catalog/catalog-builder.service";
import { MeasureRegistryService } from "./modules/registry/measure-registry.service";

/**
 * Measures module: what can be counted and its unit, the catalog tables and
 * the registry of how each aggregate is computed.
 */
@Module({
  controllers: [],
  exports: [MeasureRegistryService, MeasuresService],
  imports: [TypeOrmModule.forFeature([Measure, Metric, MetricExpression])],
  providers: [CatalogBuilderService, MeasureRegistryService, MeasuresService],
})
export class MeasuresModule {}
