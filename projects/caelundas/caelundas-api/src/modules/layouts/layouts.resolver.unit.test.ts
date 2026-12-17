import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Layout, TimelineScale } from "./layouts.entities";
import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";

const findGrid = vi.fn<(...parameters: unknown[]) => unknown>();

describe(LayoutsResolver, () => {
  let resolver: LayoutsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(LayoutsResolver, {
      providers: [{ provide: LayoutsService, useValue: { findGrid } }],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LayoutsResolver, {
      providers: [{ provide: LayoutsService, useValue: { findGrid } }],
    });

    expect(instance).toBeInstanceOf(LayoutsResolver);
  });

  it("answers the layout query with the service's grid", () => {
    expect.hasAssertions();

    const grid = { columnMinutes: 15 };

    findGrid.mockReturnValueOnce(grid);

    expect(resolver.layout(Layout.TIMELINE, TimelineScale.DAY)).toBe(grid);
    expect(findGrid).toHaveBeenCalledWith(Layout.TIMELINE, TimelineScale.DAY);
  });
});
