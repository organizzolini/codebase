import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { CorpusService } from "../../../../../corpus/corpus.service";
import { HistoricalCorpusService } from "../../../../../corpus/modules/historical-corpus/historical-corpus.service";
import { EnumerationService } from "../../../../../enumeration/enumeration.service";

import { DrawPoolService } from "./modules/draw-pool/draw-pool.service";

import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";

/**
 * Every meander a draw writes, measured, in order of rows, then
 * columns, then Code: the enumerated unit space and the historical corpus.
 *
 * Only one shape's Codes are held at a time, and its rows a batch at a time.
 */
@Injectable()
export class DrawEnumerationService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CorpusService)
    private readonly corpusService: CorpusService,
    @Inject(DrawPoolService)
    private readonly drawPoolService: DrawPoolService,
    @Inject(EnumerationService)
    private readonly enumerationService: EnumerationService,
    @Inject(HistoricalCorpusService)
    private readonly historicalCorpusService: HistoricalCorpusService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DrawEnumerationService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * One shape's Codes in order, each enumerated or hardcoded. A historical Code
   * that is also enumerated is one meander, and hardcoded.
   */
  private async items(
    shape: MeanderShape,
    isEnumerated: boolean,
    historical: readonly string[],
  ): Promise<{ code: string; isHardcoded: boolean }[]> {
    const hardcoded = new Map<string, boolean>();

    if (isEnumerated) {
      for await (const codes of this.drawPoolService.codes(shape)) {
        for (const code of codes) hardcoded.set(code, false);
      }
    }

    for (const code of historical) hardcoded.set(code, true);

    return [...hardcoded.keys()].toSorted().map((code) => ({
      code,
      isHardcoded: hardcoded.get(code) === true,
    }));
  }

  /** Every shape either half holds, by rows then columns. */
  private shapes(): {
    historical: string[];
    isEnumerated: boolean;
    shape: MeanderShape;
  }[] {
    const shapes = new Map(
      this.enumerationService
        .shapes()
        .map((shape) => [
          `${shape.rows}x${shape.columns}`,
          { historical: [] as string[], isEnumerated: true, shape },
        ]),
    );

    for (const { code, columns, rows } of this.corpusService.preserved(
      this.historicalCorpusService.entries(),
    )) {
      const key = `${rows}x${columns}`;
      const held = shapes.get(key) ?? {
        historical: [],
        isEnumerated: false,
        shape: { columns, rows },
      };

      held.historical.push(code);
      shapes.set(key, held);
    }

    return [...shapes.values()].toSorted(
      (first, second) =>
        first.shape.rows - second.shape.rows ||
        first.shape.columns - second.shape.columns,
    );
  }

  // 🌎 Public Methods

  /** The whole draw, a batch at a time, the same on every run and worker count. */
  async *batches(): AsyncGenerator<readonly MeanderRecord[]> {
    try {
      for (const { historical, isEnumerated, shape } of this.shapes()) {
        // The hundreds of historical shapes hold a few meanders each.
        if (isEnumerated) {
          this.logger.log("📐 Drawing a shape", undefined, { ...shape });
        }
        const items = await this.items(shape, isEnumerated, historical);

        yield* this.drawPoolService.records(shape, items);
      }
    } finally {
      await this.drawPoolService.close();
    }
  }

  /**
   * About how many meanders a draw writes, known before it starts. Slightly
   * over, since a historical Code that is also enumerated counts twice.
   */
  estimate(): number {
    return this.shapes().reduce(
      (sum, { historical, isEnumerated, shape }) =>
        sum +
        historical.length +
        (isEnumerated ? this.enumerationService.count(shape) : 0),
      0,
    );
  }
}
