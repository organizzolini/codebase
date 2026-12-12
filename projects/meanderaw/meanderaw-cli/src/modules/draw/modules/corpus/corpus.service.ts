import { Inject, Injectable } from "@nestjs/common";

import { CodeService } from "@codebase/meanderaw-core";
import { MeanderawDatabaseService } from "@codebase/meanderaw-db";

import { CharacteristicsService } from "../../../characteristics/characteristics.service";
import { DRAW_MINIMUM_ROWS } from "../enumeration/enumeration.constants";
import { TileEnumerationService } from "../enumeration/tile-enumeration.service";

import {
  DuplicateCorpusCodeError,
  HISTORICAL_CORPUS_EDGE_BUDGET,
} from "./corpus.constants";

import type { Characteristics } from "../../../characteristics/characteristics.types";
import type { CorpusEntry } from "./corpus.types";
import type { CodeObject } from "@codebase/meanderaw-core";
import type { Meander } from "@codebase/meanderaw-db";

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
    const characteristics = this.characteristicsService.compute(canonical);
    const isReducible = this.characteristicsService.isReducible(canonical);
    const formatted = this.codeService.format(canonical);

    try {
      const existing = await this.databaseService.findOneByCode(formatted);
      if (existing) {
        return existing;
      }

      return await this.save(entry, canonical, {
        characteristics,
        code: formatted,
        isReducible,
      });
    } catch (error) {
      throw new DuplicateCorpusCodeError(formatted, error);
    }
  }

  /** Builds the hardcoded row one measured entry becomes, and writes it. */
  private async save(
    entry: CorpusEntry,
    canonical: CodeObject,
    measured: {
      characteristics: Characteristics;
      code: string;
      isReducible: boolean;
    },
  ): Promise<Meander> {
    return this.databaseService.save({
      characteristics: this.characteristicsService.stored(
        measured.characteristics,
        measured.isReducible,
      ),
      code: measured.code,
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
    });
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
