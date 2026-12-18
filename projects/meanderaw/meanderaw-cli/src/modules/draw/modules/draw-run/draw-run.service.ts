import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";

import {
  MeanderawDatabaseAggregatesService,
  MeanderawDatabaseService,
} from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import { CorpusService } from "../../../corpus/corpus.service";
import { HistoricalCorpusService } from "../../../corpus/modules/historical-corpus/historical-corpus.service";

import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";
import { DrawIndexService } from "./modules/draw-index/draw-index.service";

/**
 * Executes a full draw run: clears existing meander rows, ingests the
 * historical corpus, enumerates the budgeted lattice space, writes the HTML
 * index pages, and rebuilds the aggregate count tables.
 */
@Injectable()
export class DrawRunService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DrawEnumerationService)
    private readonly drawEnumerationService: DrawEnumerationService,
    @Inject(DrawIndexService)
    private readonly drawIndexService: DrawIndexService,
    @Inject(CorpusService)
    private readonly corpusService: CorpusService,
    @Inject(HistoricalCorpusService)
    private readonly historicalCorpusService: HistoricalCorpusService,
    @Inject(MeanderawDatabaseService)
    private readonly databaseService: MeanderawDatabaseService,
    @Inject(MeanderawDatabaseAggregatesService)
    private readonly aggregatesService: MeanderawDatabaseAggregatesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DrawRunService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Writes `output/index.html` and every pattern's page. Runs once both halves
   * have committed.
   */
  private async writePages(): Promise<void> {
    const pages = await this.drawIndexService.build();

    for (const [relativePath, content] of Object.entries(pages)) {
      const fullPath = path.join("output", relativePath);

      await mkdir(path.dirname(fullPath), { recursive: true });
      await writeFile(fullPath, content);
    }

    this.logger.log("✨ Rebuilt the index pages");
  }

  // 🌎 Public Methods

  /**
   * Draws every meander after clearing the existing rows. The hardcoded corpus
   * goes first, so its rows keep their Codes.
   */
  public async run(): Promise<void> {
    await this.databaseService.clear();

    // `ingest` hands back one row per corpus entry, and entries that share a
    // Code share a row, so the rows are counted by id rather than by entry.
    const ingested = await this.corpusService.ingest(
      this.historicalCorpusService.entries(),
    );
    const hardcoded = new Set(ingested.map(({ id }) => id)).size;

    this.logger.log("✨ Ingested the historical corpus", undefined, {
      hardcoded,
    });

    const enumerated = await this.drawEnumerationService.drawAll();

    this.logger.log("✨ Generated every meander", undefined, {
      enumerated,
      hardcoded,
      total: enumerated + hardcoded,
    });

    await this.writePages();
    await this.aggregatesService.rebuild();

    this.logger.log("✨ Rebuilt the aggregate counts");
  }
}
