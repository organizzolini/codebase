import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Layout } from "./layout.entities";
import { LayoutsService } from "./layouts.service";
import { TimelineScale } from "./timeline-scale.entities";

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
});
