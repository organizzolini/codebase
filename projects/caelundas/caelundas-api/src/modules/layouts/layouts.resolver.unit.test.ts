import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";
import { CalendarWindow } from "./modules/windows/calendar-window.entities";

const findWindows = vi.fn<(...parameters: unknown[]) => unknown>();

describe(LayoutsResolver, () => {
  let resolver: LayoutsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(LayoutsResolver, {
      providers: [{ provide: LayoutsService, useValue: { findWindows } }],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LayoutsResolver, {
      providers: [{ provide: LayoutsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(LayoutsResolver);
  });

  it("answers the windows query with the service's windows", () => {
    expect.hasAssertions();

    const windows = { columnMinutes: null, read: {}, visible: {} };

    findWindows.mockReturnValueOnce(windows);

    expect(
      resolver.windows({
        anchor: "2026-10-22T12:00:00.000Z",
        window: CalendarWindow.WEEK,
      }),
    ).toBe(windows);
    expect(findWindows).toHaveBeenCalledWith({
      anchor: "2026-10-22T12:00:00.000Z",
      window: "week",
    });
  });
});
