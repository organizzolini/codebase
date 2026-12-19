import { Query, Resolver } from "@nestjs/graphql";

import { MeasuresService } from "./modules/measures/measures.service";
import { MetricCatalogEntity } from "./modules/measures/modules/catalog-builder/metric-catalog.entities";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the `metricCatalog` query: available measures and metrics.
 */
@Resolver()
export class MetricsResolver {
  // 🏗 Dependency Injection

  constructor(private readonly measuresService: MeasuresService) {}

  // 🔎 Queries

  /**
   * The measures and the metrics a calendarEvents query may name.
   */
  @Query(() => MetricCatalogEntity, {
    description:
      "The metrics a metrics query may name by slug, with each one's name, icon, note, unit and whether its groups add up to their parent, and the measures they are built from. Read from the metrics and measures tables.",
    name: "metricCatalog",
  })
  public async metricCatalog(): Promise<GraphQLData<MetricCatalogEntity>> {
    return this.measuresService.describe();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
