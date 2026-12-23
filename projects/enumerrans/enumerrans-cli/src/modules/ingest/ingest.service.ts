import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { LoggerService } from "@codebase/observability";

import { CatalogIngestService } from "./modules/catalog-ingest/catalog-ingest.service";
import { NumbersIngestService } from "./modules/numbers-ingest/numbers-ingest.service";

/**
 * Fills enumerrans-db from enumerrans-core in one transaction: the catalog,
 * then the numbers with their tags and edges, and analyzes the refilled tables.
 */
@Injectable()
export class IngestService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly catalogIngestService: CatalogIngestService,
    private readonly numbersIngestService: NumbersIngestService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(IngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Rebuilds the catalog, numbers, their tags and edges up to `maximum` in one transaction. */
  async ingest(maximum: number): Promise<void> {
    const started = Date.now();
    // What can fail on the maximum fails here, before the transaction opens.
    const source = this.numbersIngestService.compute(maximum);

    await this.dataSource.transaction(async (manager) => {
      const tagIds = await this.catalogIngestService.write(manager);
      await this.numbersIngestService.write(manager, source, tagIds);
      // The written tables' statistics are wrong until Postgres next analyzes them itself.
      await manager.query(
        "analyze numbers, number_tags, divisor_edges, aliquot_edges",
      );
    });

    this.logger.info("🔢 Ingested the numbers", undefined, {
      maximum,
      milliseconds: Date.now() - started,
    });
  }
}
