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

import { TagsService } from "../../../tags/tags.service";
import { DrawWriteService } from "../draw-write/draw-write.service";
import { PatternsService } from "../patterns/patterns.service";

import { DrawRunService } from "./draw-run.service";
import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";

import type { NumberedMeander } from "./modules/draw-enumeration/draw-enumeration.types";
import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "@codebase/testing/nestjs";
import type { EntityManager } from "typeorm";

/** The one connection the transaction hands the draw. */
const manager = createMock<EntityManager>();

/** A batch of records, as `[number, isHardcoded]` pairs. */
function batch(...records: [number, boolean][]): NumberedMeander[] {
  return records.map(([number, isHardcoded]) =>
    createMock<NumberedMeander>({ isHardcoded, number }),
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
            yield await Promise.resolve(batch([1, true], [2, false]));
            yield batch([3, false]);
          },
        }),
      },
      {
        provide: DrawWriteService,
        useValue: createMock<DrawWriteService>({
          clear: step("clear"),
          insert,
          pruneTagsAndRestartNumbering: step("finish"),
          vacuum: step("vacuum"),
        }),
      },
      {
        provide: PatternsService,
        useValue: createMock<PatternsService>({
          refreshTagsAndPatterns: step("patterns"),
        }),
      },
      {
        provide: TagsService,
        useValue: createMock<TagsService>({
          addValues: step("values"),
          id: () => 7,
          sync: async () => {
            await step("tags")();

            return new Map([["rows", 7]]);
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

  it("writes everything in one transaction, the patterns last, then vacuums", async () => {
    await service.run();

    expect(steps).toStrictEqual([
      "begin",
      "clear",
      "tags",
      "values",
      "insert",
      "values",
      "insert",
      "finish",
      "patterns",
      "commit",
      "vacuum",
    ]);
    expect(insert.mock.calls[0]?.[2]).toStrictEqual([
      { number: 1, tagIds: [7] },
      { number: 2, tagIds: [7] },
    ]);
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
