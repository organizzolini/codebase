import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { getMetadataArgsStorage } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { EntityManager, Repository } from "typeorm";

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

  describe("inWriteTransaction", () => {
    it("takes the writers' lock before the work, in the work's transaction", async () => {
      const steps: string[] = [];
      const manager = createMock<EntityManager>();
      vi.mocked(manager.query).mockImplementation(async (sql) => {
        await Promise.resolve();
        steps.push(sql);

        return [];
      });
      const built = await buildTestingModule(DatabaseService, MODULE_OPTIONS);
      const repository = built.module.get<Repository<Meander>>(
        getRepositoryToken(Meander),
      );
      vi.mocked(repository.manager.transaction).mockImplementation(
        // 🎯 Runs the body on the manager, as a transaction would.
        async (...args: unknown[]) => {
          const [body] = args;
          const result: unknown =
            typeof body === "function" ? await body(manager) : undefined;

          return result;
        },
      );

      await expect(
        built.instance.inWriteTransaction(async (held) => {
          await Promise.resolve();
          steps.push("work");

          return held;
        }),
      ).resolves.toBe(manager);

      expect(steps).toStrictEqual([
        "SELECT pg_advisory_xact_lock(7361040912)",
        "work",
      ]);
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
