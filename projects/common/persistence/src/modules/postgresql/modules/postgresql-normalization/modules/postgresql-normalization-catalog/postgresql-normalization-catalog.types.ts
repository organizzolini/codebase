// 🏷️ Types

/** What `PostgresqlNormalizationCatalogService.read` is given. */
export interface PostgresNormalizationCatalogOptions {
  /** Schemas to read; every non-system one when absent. */
  readonly schemas?: readonly string[];
}
