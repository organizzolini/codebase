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

import type { MeanderRecord } from "./modules/meander/meander.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { Repository } from "typeorm";

/** Built with a repository mock in place of Postgres. */
const MODULE_OPTIONS: TestingModuleOptions = {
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
