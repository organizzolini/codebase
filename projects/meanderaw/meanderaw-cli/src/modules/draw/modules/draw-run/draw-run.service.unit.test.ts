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
import type { EntityManager } from "typeorm";

/** The one connection the transaction hands the draw. */
const manager = createMock<EntityManager>();

/** A batch of records, as `[code, isHardcoded]` pairs. */
function batch(...records: [string, boolean][]): MeanderRecord[] {
  return records.map(([code, isHardcoded]) =>
    createMock<MeanderRecord>({ code, isHardcoded }),
  );
}

describe(DrawRunService, () => {
  let steps: string[];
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
          inWriteTransaction: (async (
            work: (entities: EntityManager) => Promise<unknown>,
          ) => {
            steps.push("begin");
            const result = await work(manager);
            steps.push("commit");

            return result;
          }) as MeanderawDatabaseService["inWriteTransaction"],
        }),
      },
      {
        provide: DrawEnumerationService,
        useValue: createMock<DrawEnumerationService>({
          batches: async function* batches() {
            yield await Promise.resolve(batch(["a", true], ["b", false]));
            yield batch(["c", false]);
          },
        }),
      },
      {
        provide: DrawWriteService,
        useValue: createMock<DrawWriteService>({
          clear: step("clear"),
          dropUnusedValues: step("drop"),
          insert,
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

  it("writes everything in one transaction, then vacuums", async () => {
    await service.run();

    expect(steps).toStrictEqual([
      "begin",
      "clear",
      "attributes",
      "values",
      "insert",
      "values",
      "insert",
      "drop",
      "commit",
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

  it("neither commits nor vacuums when a batch fails", async () => {
    insert.mockRejectedValueOnce(new Error("💥 midway"));

    await expect(service.run()).rejects.toThrow("💥 midway");

    expect(steps).not.toContain("commit");
    expect(steps).not.toContain("vacuum");
  });
});
