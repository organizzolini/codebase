import { createMock } from "@golevelup/ts-vitest";
import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it } from "vitest";

import { PostgresqlConnectionService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DatabaseService } from "./database.service";
import { AttributeTree } from "./modules/facets/facets.entities";

import type { EntityManager } from "typeorm";

describe(DatabaseService, () => {
  const dataSource = { isInitialized: true };
  const postgresqlConnectionService = createMock<PostgresqlConnectionService>();
  const providers = [
    { provide: getDataSourceToken(), useValue: dataSource },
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

  it("reports an initialized data source as connected", () => {
    dataSource.isInitialized = true;

    expect(service.isConnected()).toBe(true);
  });

  it("reports an uninitialized data source as disconnected", () => {
    dataSource.isInitialized = false;

    expect(service.isConnected()).toBe(false);
  });

  it("refreshes the attribute trees through the manager it is given", async () => {
    const manager = createMock<EntityManager>();

    await service.refreshViews(manager);

    expect(
      postgresqlConnectionService.refreshMaterializedViews,
    ).toHaveBeenCalledExactlyOnceWith(manager, [AttributeTree]);
  });
});
