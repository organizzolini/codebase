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

import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeCatalogService } from "../../../attributes/modules/attribute-catalog/attribute-catalog.service";
import { DrawWriteService } from "../draw-write/draw-write.service";

import { DrawRunService } from "./draw-run.service";
import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";

import type { MeanderRecord } from "@codebase/meanderaw-db";
import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "@codebase/testing/nestjs";
import type { DataSource, EntityManager } from "typeorm";

let steps: string[] = [];

/** Runs a batch's own transaction, noting its commit. */
async function transaction<Result>(
  work: (entities: EntityManager) => Promise<Result>,
): Promise<Result> {
  const result = await work(createMock<EntityManager>());
  steps.push("commit");

  return result;
}

/** The connection that holds the writers' lock for the whole draw. */
const manager = createMock<EntityManager>({
  dataSource: createMock<DataSource>({
    transaction: transaction as DataSource["transaction"],
  }),
});

/** A batch of records, as `[code, isHardcoded]` pairs. */
function batch(...records: [string, boolean][]): MeanderRecord[] {
  return records.map(([code, isHardcoded]) =>
    createMock<MeanderRecord>({ code, isHardcoded }),
  );
}

describe(DrawRunService, () => {
  let logger: BuiltTestingModule<DrawRunService>["logger"];
  let service: DrawRunService;
  let insert: Mock<DrawWriteService["insert"]>;

  /** Records that a step ran. */
  const step = (name: string) => async (): Promise<void> => {
    await Promise.resolve();
    steps.push(name);
  };

  const moduleOptions = (): TestingModuleOptions => ({
    providers: [
      {
        provide: MeanderawDatabaseService,
        useValue: createMock<MeanderawDatabaseService>({
          clear: step("clear"),
          inWriteTransaction: async (
            work: (entities: EntityManager) => Promise<unknown>,
          ) => {
            steps.push("lock");
            const result = await work(manager);
            steps.push("unlock");

            return result;
          },
        }),
      },
      {
        provide: DrawEnumerationService,
        useValue: createMock<DrawEnumerationService>({
          batches: async function* batches() {
            yield await Promise.resolve(batch(["a", true], ["b", false]));
            yield batch(["c", false]);
          },
          estimate: () => 4,
        }),
      },
      {
        provide: DrawWriteService,
        useValue: createMock<DrawWriteService>({
          dropChangeMarks: step("unmark"),
          dropUnusedValues: step("drop"),
          insert,
          lockIngest: step("lock ingest"),
          vacuum: step("vacuum"),
        }),
      },
      {
        provide: AttributeCatalogService,
        useValue: createMock<AttributeCatalogService>({
          addValues: step("values"),
          attributeId: () => "7",
          sync: async () => {
            await step("attributes")();

            return new Map([["rows", "7"]]);
          },
          toSlugs: () => ["rows"],
        }),
      },
    ],
  });

  beforeAll(async () => {
    insert = vi.fn<DrawWriteService["insert"]>();

    const built = await buildTestingModule(DrawRunService, moduleOptions());

    service = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    steps = [];
    logger.log.mockClear();
    insert.mockReset().mockImplementation(step("insert"));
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

  it("commits each batch under the writers' lock, leaving only the last change marked", async () => {
    await service.run();

    expect(steps).toStrictEqual([
      "lock",
      "lock ingest",
      "clear",
      "attributes",
      "unmark",
      "commit",
      "values",
      "insert",
      "unmark",
      "commit",
      "values",
      "insert",
      "unmark",
      "commit",
      "drop",
      "unlock",
      "vacuum",
    ]);
    expect(
      insert.mock.calls[0]?.[1].map(({ attributeIds }) => attributeIds),
    ).toStrictEqual([["7"], ["7"]]);
    expect(logger.log).toHaveBeenCalledWith(
      "✨ Generated every meander",
      undefined,
      { enumerated: 2, hardcoded: 1, total: 3 },
    );
  });

  it("says that it started and that it is vacuuming", async () => {
    await service.run();

    expect(logger.log.mock.calls.map(([message]) => message)).toStrictEqual([
      "🏁 Started a draw",
      "🧽 Vacuuming the finished draw",
      "✨ Generated every meander",
    ]);
  });

  it("logs its progress once an interval has passed, not every batch", async () => {
    vi.useFakeTimers();
    insert.mockImplementationOnce(async () => {
      await Promise.resolve();
      vi.advanceTimersByTime(90_000);
    });

    await service.run();
    vi.useRealTimers();

    expect(
      logger.log.mock.calls.filter(([message]) => message.startsWith("⏳")),
    ).toStrictEqual([
      [
        "⏳ Drawing meanders",
        undefined,
        { estimate: 4, minutes: 1.5, percent: 50, written: 2 },
      ],
    ]);
  });

  it("stops at a batch that fails, without marking a change or vacuuming", async () => {
    insert
      .mockImplementationOnce(step("insert"))
      .mockRejectedValueOnce(new Error("💥 midway"));

    await expect(service.run()).rejects.toThrow("💥 midway");

    expect(steps.filter((name) => name === "commit")).toHaveLength(2);
    expect(steps).not.toContain("drop");
    expect(steps).not.toContain("vacuum");
  });
});
