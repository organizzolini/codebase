import { createMock } from "@golevelup/ts-vitest";
import { getDataSourceToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { refreshMaterializedViews } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DatabaseService } from "./database.service";
import { TagTree } from "./modules/facets/facets.entities";
import { CalendarEventTagSet } from "./modules/facts/facts.entities";

import type { EntityManager } from "typeorm";

vi.mock("@codebase/persistence", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  refreshMaterializedViews: vi.fn<(...args: unknown[]) => unknown>(),
}));

describe(DatabaseService, () => {
  const dataSource = { isInitialized: true };
  let service: DatabaseService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DatabaseService, {
      providers: [{ provide: getDataSourceToken(), useValue: dataSource }],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseService, {
      providers: [{ provide: getDataSourceToken(), useValue: dataSource }],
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

  it("refreshes the tag trees and the tag sets through the manager it is given", async () => {
    const manager = createMock<EntityManager>();

    await service.refreshViews(manager);

    expect(refreshMaterializedViews).toHaveBeenCalledExactlyOnceWith(manager, [
      TagTree,
      CalendarEventTagSet,
    ]);
  });
});
