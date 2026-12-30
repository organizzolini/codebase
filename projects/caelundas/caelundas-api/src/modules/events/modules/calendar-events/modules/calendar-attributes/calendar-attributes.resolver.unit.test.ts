import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CALENDAR_LIMITS } from "./calendar-attributes.constants";
import { CalendarAttributesResolver } from "./calendar-attributes.resolver";
import { CalendarAttributesService } from "./calendar-attributes.service";

describe(CalendarAttributesResolver, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarAttributesResolver, {
      providers: [{ provide: CalendarAttributesService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(CalendarAttributesResolver);
  });

  it("delegates attributes queries to CalendarAttributesService.read", async () => {
    expect.hasAssertions();

    const answer = {
      attributes: [],
      limits: CALENDAR_LIMITS,
      metrics: [],
      timezone: "America/New_York",
    };
    const read = vi
      .fn<CalendarAttributesService["read"]>()
      .mockResolvedValue(answer);
    const { instance } = await buildTestingModule(CalendarAttributesResolver, {
      providers: [{ provide: CalendarAttributesService, useValue: { read } }],
    });
    const filtering = { root: { and: [] } };

    await expect(instance.attributes(filtering)).resolves.toBe(answer);
    expect(read).toHaveBeenCalledExactlyOnceWith(filtering);
  });
});
