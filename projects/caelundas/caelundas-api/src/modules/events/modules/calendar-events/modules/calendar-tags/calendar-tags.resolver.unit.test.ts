import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CalendarTagsResolver } from "./calendar-tags.resolver";
import { CalendarTagsService } from "./calendar-tags.service";

describe(CalendarTagsResolver, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarTagsResolver, {
      providers: [{ provide: CalendarTagsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(CalendarTagsResolver);
  });

  it("delegates tags queries to CalendarTagsService.read", async () => {
    expect.hasAssertions();

    const read = vi.fn<CalendarTagsService["read"]>().mockResolvedValue([]);
    const { instance } = await buildTestingModule(CalendarTagsResolver, {
      providers: [{ provide: CalendarTagsService, useValue: { read } }],
    });
    const input = { pagination: { limit: 10, page: 1 } };

    await expect(instance.tags(input)).resolves.toStrictEqual([]);
    expect(read).toHaveBeenCalledExactlyOnceWith(input);
  });
});
