import { Inject, Injectable } from "@nestjs/common";

import { DrawRecordService } from "../draw/modules/draw-record/draw-record.service";
import { DRAW_MINIMUM_ROWS } from "../enumeration/enumeration.constants";
import { TileEnumerationService } from "../enumeration/tile-enumeration.service";

import { HISTORICAL_CORPUS_EDGE_BUDGET } from "./corpus.constants";

import type { CorpusEntry } from "./corpus.types";

/**
 * Decides which historical meanders a draw keeps, and names each by its Code.
 *
 * Only entries beyond the sixteen-edge budget, or shallower than the draw run's
 * row floor, are kept. A raised draw run budget moves nothing here.
 */
@Injectable()
export class CorpusService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DrawRecordService)
    private readonly drawRecordService: DrawRecordService,
    @Inject(TileEnumerationService)
    private readonly tileEnumerationService: TileEnumerationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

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

  /** Each entry `isPreserved` keeps, by the Code of its canonical rotation. */
  preserved(corpus: readonly CorpusEntry[]): CorpusEntry[] {
    return corpus
      .filter((entry) => this.isPreserved(entry))
      .map((entry) => ({
        ...entry,
        code: this.drawRecordService.canonicalCode(entry.code, entry),
      }));
  }
}
