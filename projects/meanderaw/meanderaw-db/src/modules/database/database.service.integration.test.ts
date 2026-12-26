import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  type DatabaseTestingModule,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { meanderRecord } from "../../../testing/meanders";

import { MEANDERAW_DATABASE_MIGRATIONS } from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { DatabaseService } from "./database.service";
import { Meander } from "./modules/meander/meander.entities";

import type { DataSource, Repository } from "typeorm";

// 🧪 Tests

/**
 * Drives `DatabaseService` against a real TypeORM connection to a throwaway
 * Postgres container, per spec #813's Testing Decisions: this is the highest
 * seam, and it asserts on persisted rows rather than on a mocked repository.
 *
 * The module is booted by `startDatabaseTestingModule`, which points
 * `DatabaseModule` at a fresh, isolated database of its own
 * instead of the local one.
 */
describe(DatabaseService, () => {
  let database: DatabaseTestingModule;
  let dataSource: DataSource;
  let repository: Repository<Meander>;
  let service: DatabaseService;

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [Meander],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: "meanderaw",
    });

    service = await database.module.resolve(DatabaseService);
    dataSource = database.dataSource;
    repository = database.repository(Meander);
  });

  afterAll(async () => {
    await database.close();
  });

  describe("save", () => {
    it("persists a meander row with every field it was given", async () => {
      const saved = await service.save(
        meanderRecord({
          attributes: { forkCount: 1 },
          code: "3c9a",
          columns: 2,
          lattice: "3c9a",
          rows: 3,
          symmetricalCodes: ["01x02y12", "01x02y21"],
        }),
      );

      await expect(
        repository.findOneByOrFail({ id: saved.id }),
      ).resolves.toMatchObject({
        code: "3c9a",
        columns: 2,
        id: saved.id,
        isHardcoded: true,
        lattice: "3c9a",
        rows: 3,
        symmetricalCodes: ["01x02y12", "01x02y21"],
      });
    });

    it("assigns each saved row its own uuidv7 id, ordered by when it was written", async () => {
      const first = await service.save(meanderRecord({ code: "0" }));
      const second = await service.save(meanderRecord({ code: "f" }));

      expect(first.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u,
      );
      expect([second.id, first.id].toSorted()).toStrictEqual([
        first.id,
        second.id,
      ]);
    });

    it("refuses a second row with a code already committed, since code is the meander's whole identity", async () => {
      await service.save(meanderRecord({ code: "duplicate-code" }));

      await expect(
        service.save(meanderRecord({ code: "duplicate-code" })),
      ).rejects.toThrow(/UNIQUE constraint/i);
    });
  });

  describe("meanders table", () => {
    it("has a column for each of a meander's own facts, and none for a measurement", () => {
      const columns = dataSource
        .getMetadata(Meander)
        .columns.map((column) => column.propertyName)
        .toSorted();

      expect(columns).toStrictEqual([
        "code",
        "columns",
        "createdAt",
        "createdBy",
        "id",
        "isHardcoded",
        "lattice",
        "repeats",
        "rows",
        "symmetricalCodes",
        "updatedAt",
        "updatedBy",
      ]);
    });
  });

  describe("clear", () => {
    it("deletes every meander row, so a regenerated draw run writes the same codes again rather than colliding with them", async () => {
      await service.save(meanderRecord({ code: "clear-first-row" }));
      await service.save(meanderRecord({ code: "clear-second-row" }));

      await service.clear();

      await expect(repository.find()).resolves.toStrictEqual([]);
      await expect(
        service.save(meanderRecord({ code: "clear-first-row" })),
      ).resolves.toMatchObject({ code: "clear-first-row" });
    });
  });

  it("writes in a caller's transaction, and rolls back with it", async () => {
    const before = await repository.count();

    await expect(
      dataSource.transaction(async (manager) => {
        await service.save(meanderRecord({ code: "01x02y77" }), manager);
        throw new Error("💥 midway");
      }),
    ).rejects.toThrow("💥 midway");

    await expect(repository.count()).resolves.toBe(before);
  });
});
