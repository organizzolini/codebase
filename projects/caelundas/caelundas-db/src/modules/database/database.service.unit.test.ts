import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { PostgresqlConnectionService } from "@codebase/persistence";
import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";
import { AttributeTree } from "./modules/attribute/attribute-tree.entities";

import type { EntityManager } from "typeorm";

describe(DatabaseService, () => {
  const postgresqlConnectionService = createMock<PostgresqlConnectionService>();
  const providers = [
    {
      provide: PostgresqlConnectionService,
      useValue: postgresqlConnectionService,
    },
  ];
  let service: DatabaseService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DatabaseService, {
      providers,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseService, {
      providers,
    });

    expect(instance).toBeInstanceOf(DatabaseService);
  });

  it("refreshes the attribute trees through the manager it is given", async () => {
    const manager = createMock<EntityManager>();

    await service.refreshViews(manager);

    expect(
      postgresqlConnectionService.refreshMaterializedViews,
    ).toHaveBeenCalledExactlyOnceWith(manager, [AttributeTree]);
  });

  it("gives every entity with a surrogate id a natural key", () => {
    expect(() => {
      expectNaturalKeys(DATABASE_ENTITIES);
    }).not.toThrow();
  });
});
