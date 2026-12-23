import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { DEFAULT_SEQUENCE_CAPS } from "@codebase/enumerrans-core";
import { LoggerService } from "@codebase/observability";

import { CatalogIngestService } from "./modules/catalog-ingest/catalog-ingest.service";
import { FiltersIngestService } from "./modules/filters-ingest/filters-ingest.service";
import { NumbersIngestService } from "./modules/numbers-ingest/numbers-ingest.service";

import type { SequenceCaps } from "@codebase/enumerrans-core";

/**
 * Fills enumerrans-db from enumerrans-core in one transaction: the catalog,
 * then the numbers with their tags and edges, then every filter's bitmap, and analyzes
 * the refilled tables.
 */
@Injectable()
export class IngestService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly catalogIngestService: CatalogIngestService,
    private readonly numbersIngestService: NumbersIngestService,
    private readonly filtersIngestService: FiltersIngestService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(IngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Rebuilds the catalog, numbers, their tags, edges and filters up to `maximum` in one transaction,
   * with each sequence capped by `caps`.
   */
  async ingest(
    maximum: number,
    caps: SequenceCaps = DEFAULT_SEQUENCE_CAPS,
  ): Promise<void> {
    const started = Date.now();
    const rows = this.numbersIngestService.compute(maximum, caps);

    await this.dataSource.transaction(async (manager) => {
      const ids = await this.catalogIngestService.write(manager);
      await this.numbersIngestService.write(manager, rows, ids.tags);
      await this.filtersIngestService.write(manager, rows.numbers, ids);
      // The refilled tables' statistics are wrong until Postgres next analyzes them itself.
      await manager.query(
        "analyze numbers, number_tags, divisor_edges, aliquot_edges, filters",
      );
    });

    this.logger.info("🔢 Ingested the numbers", undefined, {
      maximum,
      milliseconds: Date.now() - started,
    });
  }
}
