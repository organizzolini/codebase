import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CorpusService } from "../../../../../corpus/corpus.service";
import { HistoricalCorpusService } from "../../../../../corpus/modules/historical-corpus/historical-corpus.service";
import { EnumerationService } from "../../../../../enumeration/enumeration.service";

import { DrawEnumerationService } from "./draw-enumeration.service";
import { DrawPoolService } from "./modules/draw-pool/draw-pool.service";

import type { NumberedMeander } from "./draw-enumeration.types";
import type { DrawWorkerItem } from "./modules/draw-pool/draw-pool.types";
import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the class under test is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  mocks: [
    CorpusService,
    DrawPoolService,
    EnumerationService,
    HistoricalCorpusService,
  ],
};

/** The codes each shape enumerates, out of order, as workers return them. */
const ENUMERATED: Record<string, string[][]> = {
  "2x1": [["b", "a"], ["c"]],
  "2x2": [["e"], ["d"]],
};

// 🧪 Tests

describe(DrawEnumerationService, () => {
  let corpusService: CorpusService;
  let drawPoolService: DrawPoolService;
  let enumerationService: EnumerationService;
  let service: DrawEnumerationService;

  const drawn = async (): Promise<NumberedMeander[]> => {
    const records: NumberedMeander[] = [];

    for await (const batch of service.batches()) records.push(...batch);

    return records;
  };

  beforeAll(async () => {
    const built = await buildTestingModule(
      DrawEnumerationService,
      MODULE_OPTIONS,
    );

    service = built.instance;
    corpusService = built.mock(CorpusService);
    drawPoolService = built.mock(DrawPoolService);
    enumerationService = built.mock(EnumerationService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(enumerationService.shapes).mockReturnValue([
      { columns: 2, rows: 2 },
      { columns: 1, rows: 2 },
    ]);
    vi.mocked(corpusService.preserved).mockReturnValue([
      { code: "b", columns: 1, rows: 2 },
      { code: "f", columns: 9, rows: 1 },
    ]);
    vi.mocked(drawPoolService.codes).mockImplementation(async function* codes({
      columns,
      rows,
    }: MeanderShape) {
      yield* await Promise.resolve(ENUMERATED[`${rows}x${columns}`] ?? []);
    });
    vi.mocked(drawPoolService.records).mockImplementation(
      async function* records(_shape, items: readonly DrawWorkerItem[]) {
        yield await Promise.resolve(
          items.map((item) => createMock<MeanderRecord>(item)),
        );
      },
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawEnumerationService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(DrawEnumerationService);
  });

  it("numbers by rows, then columns, then Code, over both halves", async () => {
    const records = await drawn();

    expect(
      records.map(({ code, number }) => `${number}:${code}`),
    ).toStrictEqual(["1:f", "2:a", "3:b", "4:c", "5:d", "6:e"]);
  });

  it("stores a historical meander whose Code is also enumerated once, as hardcoded", async () => {
    const records = await drawn();

    expect(
      records.map(({ code, isHardcoded }) => `${code}:${isHardcoded}`),
    ).toStrictEqual([
      "f:true",
      "a:false",
      "b:true",
      "c:false",
      "d:false",
      "e:false",
    ]);
  });

  it("measures nothing for a shape the budget does not enumerate", async () => {
    await drawn();

    expect(drawPoolService.codes).toHaveBeenCalledTimes(2);
  });

  it("ends the pool's threads, whether the draw finishes or is abandoned", async () => {
    const batches = service.batches();
    await batches.next();
    await batches.return(undefined);

    expect(drawPoolService.close).toHaveBeenCalledExactlyOnceWith();
  });
});
