import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { getMetadataArgsStorage } from "typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { meanderRecord } from "../../../testing/meanders";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";
import { MeanderawDatabasePatternsService } from "./modules/meanderaw-database-patterns/meanderaw-database-patterns.service";

import type { MeanderRecord } from "./modules/meander/meander.types";
import type { MeanderHolding } from "./modules/meanderaw-database-patterns/meanderaw-database-patterns.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { Repository } from "typeorm";

/** Built with a repository mock in place of Postgres. */
const MODULE_OPTIONS: TestingModuleOptions = {
  mocks: [MeanderawDatabasePatternsService],
  providers: [
    {
      provide: getRepositoryToken(Meander),
      useValue: createMock<Repository<Meander>>(),
    },
    {
      provide: getRepositoryToken(Characteristic),
      useValue: createMock<Repository<Characteristic>>(),
    },
  ],
};

// 🧪 Tests

describe(DatabaseService, () => {
  let service: DatabaseService;
  let meanderRepository: Repository<Meander>;
  let patternsService: MeanderawDatabasePatternsService;

  const record: MeanderRecord = meanderRecord({
    code: "3c9a",
    columns: 2,
    lattice: "3c9a",
    rows: 3,
  });
  const savedMeander = createMock<Meander>({
    id: "01a107d6-cff8-7238-8684-a2a863bc6928",
    ...record,
  });

  beforeAll(async () => {
    const built = await buildTestingModule(DatabaseService, MODULE_OPTIONS);

    service = built.instance;
    meanderRepository = built.module.get(getRepositoryToken(Meander));
    patternsService = built.module.get(MeanderawDatabasePatternsService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DatabaseService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(DatabaseService);
  });

  describe("findOneByCode", () => {
    it("delegates findOneBy with the Code alone", async () => {
      vi.mocked(meanderRepository.findOneBy).mockResolvedValue(savedMeander);

      await expect(service.findOneByCode("02x03y3c9a")).resolves.toStrictEqual(
        savedMeander,
      );
      expect(meanderRepository.findOneBy).toHaveBeenCalledWith({
        code: "02x03y3c9a",
      });
    });
  });

  describe("patterns", () => {
    it("delegates patternShapeCounts and patternRows to MeanderawDatabasePatternsService", async () => {
      const counts = [{ columns: 1, count: 2, key: "isWhirl", rows: 3 }];
      const holding = createMock<MeanderHolding>({
        characteristics: { isWhirl: true },
        code: "3c9a",
      });
      async function* batches(): AsyncGenerator<MeanderHolding[]> {
        await Promise.resolve();
        yield [holding];
      }

      vi.mocked(patternsService.patternShapeCounts).mockResolvedValue(counts);
      vi.mocked(patternsService.patternRows).mockReturnValue(batches());

      await expect(
        service.patternShapeCounts(["isWhirl"]),
      ).resolves.toStrictEqual(counts);
      expect(patternsService.patternShapeCounts).toHaveBeenCalledWith([
        "isWhirl",
      ]);

      const collected: MeanderHolding[][] = [];
      for await (const batch of service.patternRows("isWhirl", 10)) {
        collected.push(batch);
      }

      expect(collected).toStrictEqual([[holding]]);
      expect(patternsService.patternRows).toHaveBeenCalledWith("isWhirl", 10);
    });
  });

  describe("entities", () => {
    it("gives every entity with a surrogate id a natural key", () => {
      expect(() => {
        expectNaturalKeys(DATABASE_ENTITIES);
      }).not.toThrow();
    });

    it("exempts only entities whose primary key has no generated id", () => {
      const surrogate = new Set<unknown>([Characteristic, Meander]);
      const withGeneratedKey = DATABASE_ENTITIES.filter(
        (entity) => !surrogate.has(entity),
      )
        .filter((entity) =>
          getMetadataArgsStorage().columns.some(
            (column) =>
              column.target === entity &&
              column.options.generated !== undefined,
          ),
        )
        .map((entity) => entity.name);

      expect(withGeneratedKey).toStrictEqual([]);
    });
  });
});
