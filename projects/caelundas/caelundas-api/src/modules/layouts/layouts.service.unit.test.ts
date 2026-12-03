import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Layout } from "./layout.entities";
import { LayoutsService } from "./layouts.service";
import { CalendarWindow } from "./modules/windows/calendar-window.entities";
import { TimelineScale } from "./modules/windows/timeline-scale.entities";
import { WindowsService } from "./modules/windows/windows.service";

describe(LayoutsService, () => {
  let service: LayoutsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LayoutsService, {
      providers: [WindowsService],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LayoutsService, {
      providers: [WindowsService],
    });

    expect(instance).toBeInstanceOf(LayoutsService);
  });

  it("works out the windows a view and a timeline scale read", () => {
    expect.hasAssertions();

    expect(
      service.findWindows({
        anchor: "2026-10-22T12:00:00.000Z",
        scale: TimelineScale.YEAR,
        window: CalendarWindow.TIMELINE,
      }).visible,
    ).toStrictEqual({
      end: new Date("2027-01-01T00:00:00.000Z"),
      start: new Date("2026-01-01T00:00:00.000Z"),
    });
    expect(
      service.findWindows({ anchor: new Date("2026-10-22T12:00:00Z") })
        .columnMinutes,
    ).toBeNull();
  });

  it("reads a layout as the window it names, ahead of the window", () => {
    expect.hasAssertions();

    expect(
      service.findWindows({
        anchor: "2026-10-22T12:00:00.000Z",
        layout: Layout.WEEK,
        window: CalendarWindow.MONTH,
      }).visible,
    ).toStrictEqual(
      service.findWindows({
        anchor: "2026-10-22T12:00:00.000Z",
        window: CalendarWindow.WEEK,
      }).visible,
    );
  });
});
