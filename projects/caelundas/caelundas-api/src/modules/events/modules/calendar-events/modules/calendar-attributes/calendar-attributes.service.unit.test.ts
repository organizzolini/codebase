import { BadRequestException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../testing/attributes/attribute-index";
import { createSeedCatalog } from "../../../../../../../testing/metrics/metric-catalog";
import { AttributesService } from "../../../../../attributes/attributes.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventsService } from "../../../../events.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import { CALENDAR_LIMITS } from "./calendar-attributes.constants";
import { CalendarAttributesService } from "./calendar-attributes.service";

describe(CalendarAttributesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarAttributesService, {
      providers: [
        { provide: CalendarEventsInputService, useValue: {} },
        { provide: EventsService, useValue: {} },
        { provide: MeasuresService, useValue: {} },
        { provide: AttributesService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(CalendarAttributesService);
  });

  it("validates the inputs, then answers rows, limits and metrics", async () => {
    expect.hasAssertions();

    const index = await createAttributeIndex([
      { id: "body", key: "body", name: "Body", rank: 1 },
    ]);
    const catalog = createSeedCatalog();
    const parsedFilter = { combinator: "and", groups: [], rules: [] };
    const read = {
      dates: ["2026-03-01", "2026-03-31"] as [string, string],
      filter: parsedFilter,
    };
    const readFiltering = vi
      .fn<(...args: unknown[]) => unknown>()
      .mockReturnValue(read);
    const counts = new Map([["mars", 1]]);
    const countAttributes = vi
      .fn<EventsService["countAttributes"]>()
      .mockResolvedValue(counts);
    const toRows = vi.fn<AttributesService["toRows"]>().mockReturnValue([]);
    const describeCatalog = vi
      .fn<(value: unknown) => unknown>()
      .mockReturnValue({
        metrics: [
          {
            additive: true,
            icon: "hash",
            name: "Events",
            note: "How many.",
            slug: "events",
          },
        ],
      });
    const { instance } = await buildTestingModule(CalendarAttributesService, {
      providers: [
        { provide: CalendarEventsInputService, useValue: { readFiltering } },
        {
          provide: EventsService,
          useValue: { countAttributes },
        },
        {
          provide: MeasuresService,
          useValue: {
            describeCatalog,
            getCatalog: vi
              .fn<MeasuresService["getCatalog"]>()
              .mockResolvedValue(catalog),
          },
        },
        {
          provide: AttributesService,
          useValue: {
            index: vi.fn<AttributesService["index"]>().mockResolvedValue(index),
            toRows,
          },
        },
      ],
    });
    const filtering = { root: { and: [] } };
    const result = await instance.read(filtering);

    expect(readFiltering).toHaveBeenCalledWith(filtering, index);
    expect(countAttributes).toHaveBeenCalledWith(
      ["2026-03-01", "2026-03-31"],
      parsedFilter,
      index,
    );
    expect(toRows).toHaveBeenCalledWith({ counts, index });
    expect(result).toStrictEqual({
      attributes: [],
      limits: CALENDAR_LIMITS,
      metrics: [
        { icon: "hash", name: "Events", note: "How many.", slug: "events" },
      ],
      timezone: "America/New_York",
    });
  });

  it("propagates BadRequestException from input validation without counting", async () => {
    expect.hasAssertions();

    const index = await createAttributeIndex([]);
    const catalog = createSeedCatalog();
    const readFiltering = vi
      .fn<(...args: unknown[]) => unknown>()
      .mockImplementation(() => {
        throw new BadRequestException("blocked attribute");
      });
    const countAttributes = vi.fn<EventsService["countAttributes"]>();
    const { instance } = await buildTestingModule(CalendarAttributesService, {
      providers: [
        { provide: CalendarEventsInputService, useValue: { readFiltering } },
        { provide: EventsService, useValue: { countAttributes } },
        {
          provide: MeasuresService,
          useValue: {
            getCatalog: vi
              .fn<MeasuresService["getCatalog"]>()
              .mockResolvedValue(catalog),
          },
        },
        {
          provide: AttributesService,
          useValue: {
            index: vi.fn<AttributesService["index"]>().mockResolvedValue(index),
          },
        },
      ],
    });

    await expect(instance.read()).rejects.toThrow(BadRequestException);
    expect(countAttributes).not.toHaveBeenCalled();
  });
});
