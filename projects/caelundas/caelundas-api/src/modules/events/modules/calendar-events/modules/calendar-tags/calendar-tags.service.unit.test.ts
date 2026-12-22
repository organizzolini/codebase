import { BadRequestException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createSeedCatalog } from "../../../../../../../testing/metrics/metric-catalog";
import { createTagIndex } from "../../../../../../../testing/tags/tag-index";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventTagRootEntity } from "../../../../../tags/modules/facets/event-facet.entities";
import { TagsService } from "../../../../../tags/tags.service";
import { DERIVED_TAG_ROOTS } from "../../../../events.constants";
import { EventsService } from "../../../../events.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import { CalendarTagsService } from "./calendar-tags.service";

import type { EventFacetEntity } from "../../../../../tags/modules/facets/event-facet.entities";
import type { GraphQLData } from "@codebase/interface";

describe(CalendarTagsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarTagsService, {
      providers: [
        { provide: CalendarEventsInputService, useValue: {} },
        { provide: EventsService, useValue: {} },
        { provide: MeasuresService, useValue: {} },
        { provide: TagsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(CalendarTagsService);
  });

  it("validates all inputs, counts facets with EventsService.findFacets, and appends derived roots", async () => {
    expect.hasAssertions();

    const index = await createTagIndex([
      { id: "planet", key: "planet", name: "Planet", rank: 1 },
    ]);
    const catalog = createSeedCatalog();
    const parsedFilter = { combinator: "and", groups: [], rules: [] };
    const parsed = {
      dates: ["2026-03-01", "2026-03-31"] as [string, string],
      filter: parsedFilter,
    };
    const facet: GraphQLData<EventFacetEntity> = {
      icon: null,
      id: "planet",
      isDefaultGroup: true,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      name: "Planet",
      note: null,
      slug: "planet",
      values: [],
    };
    const parse = vi
      .fn<(...args: unknown[]) => unknown>()
      .mockReturnValue(parsed);
    const findFacets = vi
      .fn<EventsService["findFacets"]>()
      .mockResolvedValue([facet]);
    const { instance } = await buildTestingModule(CalendarTagsService, {
      providers: [
        { provide: CalendarEventsInputService, useValue: { parse } },
        { provide: EventsService, useValue: { findFacets } },
        {
          provide: MeasuresService,
          useValue: {
            getCatalog: vi
              .fn<MeasuresService["getCatalog"]>()
              .mockResolvedValue(catalog),
          },
        },
        {
          provide: TagsService,
          useValue: {
            index: vi.fn<TagsService["index"]>().mockResolvedValue(index),
          },
        },
      ],
    });
    const input = { pagination: { limit: 10, page: 1 } };
    const result = await instance.read(input);

    expect(parse).toHaveBeenCalledWith(input, index, catalog);
    expect(findFacets).toHaveBeenCalledWith(
      { dates: ["2026-03-01", "2026-03-31"] },
      parsedFilter,
      index,
    );
    expect(result[0]).toBeInstanceOf(EventTagRootEntity);
    expect(result).toHaveLength(1 + DERIVED_TAG_ROOTS.length);
    expect(result[0]).toMatchObject({ ...facet, isDerived: false });
    expect(result.slice(1)).toStrictEqual(DERIVED_TAG_ROOTS);
  });

  it("propagates BadRequestException from input validation without reading facets", async () => {
    expect.hasAssertions();

    const index = await createTagIndex([]);
    const catalog = createSeedCatalog();
    const parse = vi
      .fn<(...args: unknown[]) => unknown>()
      .mockImplementation(() => {
        throw new BadRequestException("blocked tag");
      });
    const findFacets = vi.fn<EventsService["findFacets"]>();
    const { instance } = await buildTestingModule(CalendarTagsService, {
      providers: [
        { provide: CalendarEventsInputService, useValue: { parse } },
        { provide: EventsService, useValue: { findFacets } },
        {
          provide: MeasuresService,
          useValue: {
            getCatalog: vi
              .fn<MeasuresService["getCatalog"]>()
              .mockResolvedValue(catalog),
          },
        },
        {
          provide: TagsService,
          useValue: {
            index: vi.fn<TagsService["index"]>().mockResolvedValue(index),
          },
        },
      ],
    });

    await expect(instance.read({})).rejects.toThrow(BadRequestException);
    expect(findFacets).not.toHaveBeenCalled();
  });
});
