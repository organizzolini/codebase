import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Meander } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DrawWriteService } from "./draw-write.service";

import type { NumberedMeander } from "../draw-run/modules/draw-enumeration/draw-enumeration.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { EntityManager, Repository } from "typeorm";

describe(DrawWriteService, () => {
  let meanders: Repository<Meander>;
  let manager: EntityManager;
  let service: DrawWriteService;

  const deleted: string[] = [];

  /** A repository per entity, with its table path as TypeORM's metadata names it. */
  const getRepository = (entity: unknown): unknown => {
    const name = typeof entity === "function" ? entity.name : String(entity);

    return {
      delete: vi.fn<(where: unknown) => void>((where) => {
        deleted.push(`${name} ${JSON.stringify(where)}`);
      }),
      deleteAll: vi.fn<() => void>(() => {
        deleted.push(name);
      }),
      metadata: { tablePath: `meanderaw.${name}` },
    };
  };

  const statements = (from: { query: unknown }): string[] =>
    (from.query as { mock: { calls: [string][] } }).mock.calls.map(([sql]) =>
      sql.replaceAll(/\s+/gu, " ").trim(),
    );

  const MODULE_OPTIONS = (): TestingModuleOptions => ({
    providers: [{ provide: getRepositoryToken(Meander), useValue: meanders }],
  });

  beforeAll(async () => {
    meanders = createMock<Repository<Meander>>({
      manager: createMock<EntityManager>({
        getRepository: getRepository as EntityManager["getRepository"],
      }),
    });
    const built = await buildTestingModule(DrawWriteService, MODULE_OPTIONS());

    service = built.instance;
  });

  beforeEach(() => {
    deleted.length = 0;
    manager = createMock<EntityManager>({
      getRepository: getRepository as EntityManager["getRepository"],
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawWriteService,
      MODULE_OPTIONS(),
    );

    expect(instance).toBeInstanceOf(DrawWriteService);
  });

  it("deletes rather than truncates, so readers keep the old rows", async () => {
    await service.clear(manager);

    expect(deleted).toStrictEqual([
      "MeanderCharacteristic",
      "Meander",
      "MeanderTag",
      "AggregateMarker",
    ]);
  });

  it("writes a batch's meanders and links in one statement each", async () => {
    await service.insert(
      manager,
      [
        createMock<NumberedMeander>({
          number: 1,
          symmetricalCodes: ["a", "b"],
        }),
        createMock<NumberedMeander>({ number: 2, symmetricalCodes: [] }),
      ],
      [
        { number: 1, tagIds: [3, 4] },
        { number: 2, tagIds: [3] },
      ],
    );

    expect(statements(manager)).toHaveLength(2);
    expect(manager.query).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("meanderaw.Meander"),
      expect.arrayContaining([
        [1, 2],
        ["a,b", ""],
      ]),
    );
    expect(manager.query).toHaveBeenNthCalledWith(2, expect.any(String), [
      [1, 1, 2],
      [3, 4, 3],
    ]);
  });

  it("replaces one meander's links", async () => {
    await service.relink(manager, { number: 5, tagIds: [3, 4] });

    expect(deleted).toStrictEqual(['MeanderTag {"meanderNumber":5}']);
    expect(statements(manager)).toStrictEqual([
      expect.stringContaining("INSERT INTO meanderaw.MeanderTag"),
    ]);
    expect(manager.query).toHaveBeenNthCalledWith(1, expect.any(String), [
      [5, 5],
      [3, 4],
    ]);
  });

  it("drops only value tags nothing links to", async () => {
    await service.dropUnusedValueTags(manager);

    expect(statements(manager)).toStrictEqual([
      expect.stringMatching(/DELETE FROM meanderaw\.Tag .*value IS NOT NULL/u),
    ]);
  });

  it("vacuums the written tables outside a transaction", async () => {
    await service.vacuum();

    const [statement] = statements(meanders);

    expect(statement).toMatch(/^VACUUM \(ANALYZE\) meanderaw\.Meander,/u);
  });
});
