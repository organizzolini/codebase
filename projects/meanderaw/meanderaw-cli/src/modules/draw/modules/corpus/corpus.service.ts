import { Inject, Injectable } from "@nestjs/common";

import { CodeService } from "@codebase/meanderaw-core";
import { MeanderawDatabaseService } from "@codebase/meanderaw-db";

import { CharacteristicsService } from "../../../characteristics/characteristics.service";
import { DRAW_MINIMUM_ROWS } from "../../../enumeration/enumeration.constants";
import { TileEnumerationService } from "../../../enumeration/tile-enumeration.service";

import {
  DuplicateCorpusCodeError,
  HISTORICAL_CORPUS_EDGE_BUDGET,
} from "./corpus.constants";

import type { CorpusEntry } from "./corpus.types";
import type { CodeObject } from "@codebase/meanderaw-core";
import type { Meander, MeanderRecord } from "@codebase/meanderaw-db";

/**
 * Ingests the historical corpus through `DrawCodeService`, so every row comes from one place.
 *
 * Only entries beyond the sixteen-edge budget, or shallower than the draw run's
 * row floor, are ingested. A raised draw run budget moves nothing here.
 */
@Injectable()
export class CorpusService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CharacteristicsService)
    private readonly characteristicsService: CharacteristicsService,
    @Inject(MeanderawDatabaseService)
    private readonly databaseService: MeanderawDatabaseService,
    @Inject(CodeService)
    private readonly codeService: CodeService,
    @Inject(TileEnumerationService)
    private readonly tileEnumerationService: TileEnumerationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads one entry into the rotation its Code is stored at. */
  private canonical(entry: CorpusEntry): CodeObject {
    const { code, columns, rows } = entry;
    const parsed = this.codeService.parse(code, rows, columns);

    return this.codeService.canonicalRotation(parsed, (rotation) =>
      this.characteristicsService.tileCrossingComponentDeltaCount(rotation),
    );
  }

  /** Reads, measures, and persists one entry. */
  private async ingestOne(entry: CorpusEntry): Promise<Meander> {
    const canonical = this.canonical(entry);
    const record = this.record(entry, canonical);

    try {
      const existing = await this.databaseService.findOneByCode(record.code);
      if (existing) {
        return existing;
      }

      return await this.databaseService.save(record);
    } catch (error) {
      throw new DuplicateCorpusCodeError(record.code, error);
    }
  }

  /** Measures one entry's canonical Code into the hardcoded row it becomes. */
  private record(entry: CorpusEntry, canonical: CodeObject): MeanderRecord {
    const characteristics = this.characteristicsService.compute(canonical);
    const isReducible = this.characteristicsService.isReducible(canonical);

    return {
      characteristics: this.characteristicsService.stored(
        characteristics,
        isReducible,
      ),
      code: this.codeService.format(canonical),
      columns: entry.columns,
      isHardcoded: true,
      lattice: canonical.digits,
      repeats: canonical.repeats,
      rows: entry.rows,
      symmetricalCodes: this.codeService.symmetricalCodes(
        canonical,
        (rotation) =>
          this.characteristicsService.tileCrossingComponentDeltaCount(rotation),
      ),
    };
  }

  // 🌎 Public Methods

  /**
   * Ingests each entry `isPreserved` keeps, in order. Sequential, so a
   * failure names the entry that caused it.
   */
  async ingest(corpus: readonly CorpusEntry[]): Promise<Meander[]> {
    const beyond = corpus.filter((entry) => this.isPreserved(entry));
    const saved: Meander[] = [];

    for (const entry of beyond) {
      saved.push(await this.ingestOne(entry));
    }

    return saved;
  }

  /**
   * Whether an entry is kept as a hardcoded row: past sixteen edges, or
   * shallower than the draw run's row floor.
   */
  isPreserved(entry: CorpusEntry): boolean {
    const { columns, rows } = entry;

    return (
      rows < DRAW_MINIMUM_ROWS ||
      this.tileEnumerationService.edges({ columns, rows }) >
        HISTORICAL_CORPUS_EDGE_BUDGET
    );
  }
}
