import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonItemsService } from "./comparison-items.service";

describe(ComparisonItemsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonItemsService);

    expect(instance).toBeInstanceOf(ComparisonItemsService);
  });

  it("keeps rows longest, then entry points not found, then stacks, then names", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ComparisonItemsService);
    const service: ComparisonItemsService = instance;
    const change = {
      address: "a.ts#made",
      depth: { isLowerBound: false, value: 2 },
      projectName: "app",
    };

    const items = service.listItems({
      created: [
        { ...change, frames: ["a.ts#made", "a.ts#leaf"] },
        { ...change, remains: "not-an-entry-point" },
      ],
      deleted: [],
      unresolved: [{ address: "a.ts#no", kind: "not-found", side: "before" }],
      updated: [{ address: "a.ts#wide", entryPoints: [], projectName: "app" }],
    });

    expect(items.map(({ kind }) => kind)).toStrictEqual([
      "updated",
      "change",
      "unresolved",
      "stack",
      "entry",
    ]);
  });
});
