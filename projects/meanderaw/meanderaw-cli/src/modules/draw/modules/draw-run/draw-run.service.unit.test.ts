import { mkdir, writeFile } from "node:fs/promises";

import { createMock } from "@golevelup/ts-vitest";
import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  vi,
} from "vitest";

import {
  MeanderawDatabaseAggregatesService,
  MeanderawDatabaseService,
} from "@codebase/meanderaw-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CorpusService } from "../../../corpus/corpus.service";
import { HistoricalCorpusService } from "../../../corpus/modules/historical-corpus/historical-corpus.service";

import { DrawRunService } from "./draw-run.service";
import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";
import { DrawIndexService } from "./modules/draw-index/draw-index.service";

import type { MeanderPageContent } from "./modules/draw-index/draw-index.types";
import type { Meander } from "@codebase/meanderaw-db";
import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "@codebase/testing/nestjs";

vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

/** Two pages as `DrawIndexService.build` hands them over. */
const indexPage = ["<!doctype html>"];
const patternPage = ["<section></section>"];

describe(DrawRunService, () => {
  let build: Mock<() => Promise<Record<string, MeanderPageContent>>>;
  let clear: Mock<() => Promise<void>>;
  let drawAll: Mock<() => Promise<number>>;
  let ingest: Mock<() => Promise<Meander[]>>;
  let logger: BuiltTestingModule<DrawRunService>["logger"];
  let rebuild: Mock<() => Promise<void>>;
  let service: DrawRunService;

  /** `DrawRunService` collaborators, answering with the mocks above. */
  const moduleOptions = (): TestingModuleOptions => ({
    providers: [
      {
        provide: DrawEnumerationService,
        useValue: createMock<DrawEnumerationService>({ drawAll }),
      },
      {
        provide: DrawIndexService,
        useValue: createMock<DrawIndexService>({ build }),
      },
      {
        provide: CorpusService,
        useValue: createMock<CorpusService>({ ingest }),
      },
      {
        provide: HistoricalCorpusService,
        useValue: createMock<HistoricalCorpusService>({ entries: () => [] }),
      },
      {
        provide: MeanderawDatabaseAggregatesService,
        useValue: createMock<MeanderawDatabaseAggregatesService>({ rebuild }),
      },
      {
        provide: MeanderawDatabaseService,
        useValue: createMock<MeanderawDatabaseService>({ clear }),
      },
    ],
  });

  beforeAll(async () => {
    build = vi
      .fn<() => Promise<Record<string, MeanderPageContent>>>()
      .mockResolvedValue({
        "index.html": indexPage,
        "patterns/isSnake.html": patternPage,
      });
    clear = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    drawAll = vi.fn<() => Promise<number>>().mockResolvedValue(30_279);
    ingest = vi.fn<() => Promise<Meander[]>>().mockResolvedValue([]);
    rebuild = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);

    const built = await buildTestingModule(DrawRunService, moduleOptions());

    service = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    build.mockClear();
    clear.mockClear();
    drawAll.mockClear();
    ingest.mockClear();
    rebuild.mockClear();
    vi.mocked(writeFile).mockClear();
    vi.mocked(mkdir).mockClear();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawRunService,
      moduleOptions(),
    );

    expect(instance).toBeInstanceOf(DrawRunService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DrawRunService, moduleOptions());
  });

  it("clears existing rows, ingests hardcoded entries first, and then enumerates", async () => {
    await service.run();

    const [cleared] = clear.mock.invocationCallOrder;
    const [hardcoded] = ingest.mock.invocationCallOrder;
    const [enumerated] = drawAll.mock.invocationCallOrder;

    expect(clear).toHaveBeenCalledTimes(1);
    expect(ingest).toHaveBeenCalledTimes(1);
    expect(drawAll).toHaveBeenCalledTimes(1);
    expect(cleared ?? Infinity).toBeLessThan(hardcoded ?? 0);
    expect(hardcoded ?? Infinity).toBeLessThan(enumerated ?? 0);
  });

  it("logs how many hardcoded rows the corpus wrote, counting shared ids once", async () => {
    const shared = createMock<Meander>({
      id: "01a107d6-cff8-7238-8684-a2a863bc6928",
    });
    const single = createMock<Meander>({
      id: "01a107d6-cff8-7238-8684-a2a863bc6929",
    });

    ingest.mockResolvedValueOnce([shared, single, shared]);
    await service.run();

    expect(logger.log).toHaveBeenCalledWith(
      "✨ Ingested the historical corpus",
      undefined,
      { hardcoded: 2 },
    );
    expect(logger.log).toHaveBeenCalledWith(
      "✨ Generated every meander",
      undefined,
      { enumerated: 30_279, hardcoded: 2, total: 30_281 },
    );
  });

  it("writes the index pages after enumeration and rebuilds aggregate counts last", async () => {
    await service.run();

    expect(build).toHaveBeenCalledTimes(1);
    expect(vi.mocked(writeFile)).toHaveBeenCalledWith(
      expect.stringMatching(/output\/index\.html$/),
      indexPage,
    );
    expect(vi.mocked(writeFile)).toHaveBeenCalledWith(
      expect.stringMatching(/output\/patterns\/isSnake\.html$/),
      patternPage,
    );

    const [enumerated] = drawAll.mock.invocationCallOrder;
    const [written] = vi.mocked(writeFile).mock.invocationCallOrder;
    const [aggregated] = rebuild.mock.invocationCallOrder;

    expect(rebuild).toHaveBeenCalledTimes(1);
    expect(enumerated ?? 0).toBeLessThan(written ?? 0);
    expect(written ?? 0).toBeLessThan(aggregated ?? 0);
  });
});
