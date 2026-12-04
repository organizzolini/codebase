import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FactsService } from "./facts.service";
import * as utilities from "./facts.utilities";

import type { EntityManager } from "typeorm";

describe(FactsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FactsService);

    expect(instance).toBeInstanceOf(FactsService);
  });

  it("refreshes the facts through the manager it is given", async () => {
    const refresh = vi
      .spyOn(utilities, "refreshFacts")
      .mockResolvedValue(undefined);
    const manager = createMock<EntityManager>();
    const { instance } = await buildTestingModule(FactsService);

    await instance.refresh(manager);

    expect(refresh).toHaveBeenCalledExactlyOnceWith(manager);
  });
});
