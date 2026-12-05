import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Layout } from "./layout.entities";
import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";
import { TimelineScale } from "./timeline-scale.entities";

const findGrid = vi.fn<(...parameters: unknown[]) => unknown>();
const findWindows = vi.fn<(...parameters: unknown[]) => unknown>();

describe(LayoutsResolver, () => {
  let resolver: LayoutsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(LayoutsResolver, {
      providers: [
        { provide: LayoutsService, useValue: { findGrid, findWindows } },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LayoutsResolver, {
      providers: [
        { provide: LayoutsService, useValue: { findGrid, findWindows } },
      ],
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

  it("answers the windows query with the service's windows", () => {
    expect.hasAssertions();

    const windows = { columnMinutes: null, read: {}, visible: {} };

    findWindows.mockReturnValueOnce(windows);

    expect(
      resolver.windows({
        anchor: "2026-10-22T12:00:00.000Z",
        layout: Layout.WEEK,
      }),
    ).toBe(windows);
    expect(findWindows).toHaveBeenCalledWith({
      anchor: "2026-10-22T12:00:00.000Z",
      layout: "week",
    });
  });
});
