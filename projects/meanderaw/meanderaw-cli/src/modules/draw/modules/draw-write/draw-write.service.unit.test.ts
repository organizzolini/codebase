import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Meander } from "@codebase/meanderaw-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DrawWriteService } from "./draw-write.service";

import type { MeanderRecord } from "@codebase/meanderaw-db";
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
      deleteAll: vi.fn<() => void>(() => {
        deleted.push(name);
      }),
      metadata: {
        closureJunctionTable: { tablePath: "meanderaw.closure" },
        tablePath: `meanderaw.${name}`,
      },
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
      metadata: {
        findRelationWithPropertyPath: () => ({
          junctionEntityMetadata: {
            tablePath: "meanderaw.meander_attributes",
          },
        }),
        tablePath: "meanderaw.meanders",
      },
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
      "AggregateMarker",
    ]);
    expect(statements(manager)).toStrictEqual([
      "DELETE FROM meanderaw.meander_attributes",
    ]);
  });

  it("writes a batch's meanders, then links them by the ids returned", async () => {
    vi.mocked(manager.query).mockResolvedValueOnce([
      { code: "a", id: "1" },
      { code: "b", id: "2" },
    ]);

    await service.insert(manager, [
      {
        attributeIds: ["3", "4"],
        meander: createMock<MeanderRecord>({
          code: "a",
          symmetricalCodes: ["b", "c"],
        }),
      },
      {
        attributeIds: ["3"],
        meander: createMock<MeanderRecord>({
          code: "b",
          symmetricalCodes: [],
        }),
      },
    ]);

    expect(statements(manager)).toHaveLength(2);
    expect(statements(manager)[0]).toMatch(
      /RETURNING id, code \) SELECT id, code FROM inserted ORDER BY code$/u,
    );
    expect(manager.query).toHaveBeenNthCalledWith(2, expect.any(String), [
      ["1", "1", "2"],
      ["3", "4", "3"],
    ]);
  });

  it("replaces one meander's links", async () => {
    await service.relink(manager, { attributeIds: ["3", "4"], meanderId: "5" });

    expect(statements(manager)).toStrictEqual([
      "DELETE FROM meanderaw.meander_attributes WHERE meander_id = $1",
      expect.stringContaining("INSERT INTO meanderaw.meander_attributes"),
    ]);
    expect(manager.query).toHaveBeenNthCalledWith(2, expect.any(String), [
      ["5", "5"],
      ["3", "4"],
    ]);
  });

  it("drops only number values nothing links to", async () => {
    await service.dropUnusedValues(manager);

    expect(statements(manager)).toStrictEqual([
      expect.stringMatching(
        /DELETE FROM meanderaw\.Attribute .*value IS NOT NULL/u,
      ),
    ]);
  });

  it("vacuums the written tables outside a transaction", async () => {
    await service.vacuum();

    const [statement] = statements(meanders);

    expect(statement).toMatch(
      /^VACUUM \(ANALYZE\) meanderaw\.Meander, meanderaw\.meander_attributes,/u,
    );
  });
});
