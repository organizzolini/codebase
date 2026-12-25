import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

describe(AttributesResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesResolver, {
      mocks: [AttributesService],
    });

    expect(instance).toBeInstanceOf(AttributesResolver);
  });

  it("returns what the service reads", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(AttributesResolver, {
      mocks: [AttributesService],
    });
    const attributes = {
      attributes: [],
      limits: {
        filterNodes: 1,
        groupingFilters: 1,
        groupingLevels: 1,
        selectingAttributes: 1,
        sortingLevels: 1,
      },
      metrics: [],
    };
    mock(AttributesService).findAll.mockResolvedValue(attributes);

    await expect(instance.attributes()).resolves.toBe(attributes);
  });
});
