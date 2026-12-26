import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import {
  epigraphikDatenbankChunkResponseSchema,
  recordNumberSchema,
} from "./epigraphik-datenbank-clauss-slaby.constants";

import type {
  EdcsRange,
  EpigraphikDatenbankChunkResponse,
} from "./epigraphik-datenbank-clauss-slaby.types";

/**
 * Downloads raw JSON chunks from the Epigraphik-Datenbank Clauss-Slaby API.
 */
@Command({
  description: "Run the epigraphik-datenbank-clauss-slaby command",
  name: "epigraphik-datenbank-clauss-slaby",
})
@Injectable()
export class EpigraphikDatenbankClaussSlabyCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly ingestionRunService: IngestionRunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(EpigraphikDatenbankClaussSlabyCommand.name);
  }

  // 🔐 Private Fields

  private readonly batchSize = 1000;
  private readonly limit = 1_000_000;
  private readonly sourceHost = "https://edcs.hist.uzh.ch/api/query";

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Stores one chunk; failure keeps its row.
   *
   * @returns Whether stored, or "end" past the last record.
   */
  private async downloadChunk(start: number): Promise<"end" | boolean> {
    this.logger.info("📥 Fetching records", undefined, {
      end: start + this.batchSize,
      start,
    });

    let data: EpigraphikDatenbankChunkResponse | null;
    try {
      data = await this.fetchChunk(start);
    } catch (error: unknown) {
      this.logger.error(
        "🌐 Failed fetching chunk",
        this.ingestionRunService.describeError(error),
        {
          start,
        },
      );
      return false;
    }
    if (!data) return false;
    if (data.data.length === 0) {
      this.logger.info("🛑 Stopping after the last record", undefined, {
        start,
      });
      return "end";
    }

    // Outside the fetch's catch: a database that cannot save stops the run.
    await this.librarySourcesService.save(
      LIBRARY_SOURCES.edcs,
      `chunk-${start}.json`,
      JSON.stringify(data, null, 2),
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
    return true;
  }

  /**
   * The chunk's records, or `null` when the API does not answer with them.
   */
  private async fetchChunk(
    start: number,
  ): Promise<EpigraphikDatenbankChunkResponse | null> {
    const response = await fetch(
      `${this.sourceHost}?start=${start}&length=${this.batchSize}`,
    );
    if (!response.ok) {
      this.logger.warn("🌐 Failed fetching records", undefined, {
        start,
        status: response.status,
      });
      return null;
    }

    const payload: unknown = await response.json();
    const parsedChunkResponse =
      epigraphikDatenbankChunkResponseSchema.safeParse(payload);
    if (!parsedChunkResponse.success) {
      this.logger.warn(
        "🌐 Received an unexpected EDCS payload shape",
        undefined,
        { start },
      );
      return null;
    }
    return parsedChunkResponse.data;
  }

  // 🌎 Public Methods

  /** Bounds the scrape after this record, so ranges can be scraped side by side. */
  @Option({
    description: "The last record number to scrape, counted from 0",
    flags: "--end <record>",
  })
  parseEnd(end: string): number {
    return recordNumberSchema.parse(end);
  }

  /** Bounds the scrape before this record, so a stopped run continues from it. */
  @Option({
    description: "The first record number to scrape, counted from 0",
    flags: "--start <record>",
  })
  parseStart(start: string): number {
    return recordNumberSchema.parse(start);
  }

  /** Stores the chunks holding the records from `start` to `end`. */
  async run(
    _arguments: string[] = [],
    { end = this.limit - 1, start = 0 }: EdcsRange = {},
  ): Promise<void> {
    this.logger.info(
      "🕷️ Starting Epigraphik-Datenbank Clauss-Slaby JSON ingestion",
    );

    const outcomes: boolean[] = [];
    for (
      let offset = start - (start % this.batchSize);
      offset <= end;
      offset += this.batchSize
    ) {
      this.logger.info("📍 Reached position", undefined, {
        position: offset.toString(),
      });
      const outcome = await this.downloadChunk(offset);
      if (outcome === "end") break;
      outcomes.push(outcome);
    }
    this.ingestionRunService.assertAnyStored(LIBRARY_SOURCES.edcs, outcomes);

    this.logger.info("📥 Downloaded chunks");
  }
}
