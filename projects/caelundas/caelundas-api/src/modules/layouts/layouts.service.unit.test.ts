import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Layout } from "./layout.entities";
import { LayoutsService } from "./layouts.service";
import { TimelineScale } from "./timeline-scale.entities";

import type { Windows } from "./layouts.types";

const ANCHOR = "2026-10-22T12:00:00.000Z";

describe(LayoutsService, () => {
  let service: LayoutsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LayoutsService));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LayoutsService);

    expect(instance).toBeInstanceOf(LayoutsService);
  });

  it("answers a timeline column's length at its scale, and none for another layout", () => {
    expect.hasAssertions();

    expect(service.findGrid(Layout.TIMELINE, TimelineScale.DAY)).toStrictEqual({
      columnMinutes: 15,
    });
    expect(service.findGrid(Layout.TIMELINE, undefined)).toStrictEqual({
      columnMinutes: 1440,
    });
    expect(service.findGrid(Layout.WEEK, null)).toStrictEqual({
      columnMinutes: null,
    });
  });

  it("works out the days a timeline scale shows", () => {
    expect.hasAssertions();

    const visible = (scale: TimelineScale): Windows["visible"] =>
      service.findWindows({ anchor: ANCHOR, layout: Layout.TIMELINE, scale })
        .visible;

    expect(visible(TimelineScale.YEAR)).toStrictEqual({
      end: new Date("2027-01-01T00:00:00.000Z"),
      start: new Date("2026-01-01T00:00:00.000Z"),
    });
    expect(visible(TimelineScale.DAY)).toStrictEqual({
      end: new Date("2026-10-23T00:00:00.000Z"),
      start: new Date("2026-10-22T00:00:00.000Z"),
    });
    expect(visible(TimelineScale.WEEK)).toStrictEqual({
      end: new Date("2026-10-25T00:00:00.000Z"),
      start: new Date("2026-10-18T00:00:00.000Z"),
    });
    expect(visible(TimelineScale.MONTH)).toStrictEqual({
      end: new Date("2026-11-01T00:00:00.000Z"),
      start: new Date("2026-10-01T00:00:00.000Z"),
    });
    expect(visible(TimelineScale.QUARTER)).toStrictEqual({
      end: new Date("2027-01-03T00:00:00.000Z"),
      start: new Date("2026-09-27T00:00:00.000Z"),
    });
  });

  it("works out the days of the other layouts, a month by its six weeks", () => {
    expect.hasAssertions();

    expect(
      service.findWindows({ anchor: ANCHOR, layout: Layout.DAY }).visible,
    ).toStrictEqual({
      end: new Date("2026-10-23T00:00:00.000Z"),
      start: new Date("2026-10-22T00:00:00.000Z"),
    });
    expect(
      service.findWindows({ anchor: ANCHOR, layout: Layout.WEEK }).visible,
    ).toStrictEqual({
      end: new Date("2026-10-25T00:00:00.000Z"),
      start: new Date("2026-10-18T00:00:00.000Z"),
    });
    expect(service.findWindows({ anchor: ANCHOR }).visible).toStrictEqual({
      end: new Date("2026-11-15T00:00:00.000Z"),
      start: new Date("2026-09-24T00:00:00.000Z"),
    });
  });

  it("reads a day more either side of the days shown, and no column but a timeline's", () => {
    expect.hasAssertions();

    const windows = service.findWindows({ anchor: ANCHOR, layout: Layout.DAY });

    expect(windows.read).toStrictEqual({
      end: new Date("2026-10-24T00:00:00.000Z"),
      start: new Date("2026-10-21T00:00:00.000Z"),
    });
    expect(windows.columnMinutes).toBeNull();
  });
});
