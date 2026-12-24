import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { getMetadataArgsStorage } from "typeorm";
import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";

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
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DatabaseService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(DatabaseService);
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
