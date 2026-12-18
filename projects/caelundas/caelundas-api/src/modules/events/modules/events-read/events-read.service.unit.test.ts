import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../../../testing/tags/tag-index";
import { CalendarEventsService } from "../calendar-events/calendar-events.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { TagsService } from "../tags/tags.service";

import { EventsReadService } from "./events-read.service";
import { FilteringReadService } from "./modules/filtering-read/filtering-read.service";

import type { TagIndex } from "../tags/tags.types";
import type { Provider } from "@nestjs/common";

const SELECTION = { columns: ["name"], tagPaths: null };
const DATES: [string, string] = ["2026-03-01", "2026-03-02"];
const readOrdered = vi
  .fn<(...parameters: unknown[]) => Promise<unknown>>()
  .mockResolvedValue({ events: [], groups: [] });

/** The providers the service reads through, each answering as the test needs. */
function providersFor(index: TagIndex): Provider[] {
  return [
    PagingService,
    {
      provide: CalendarEventsService,
      useValue: { readOrdered, sanitizeSort: () => [] },
    },
    {
      provide: FilteringReadService,
      useValue: { read: () => ({ dates: DATES, filter: null }) },
    },
    {
      provide: GroupableService,
      useValue: { sanitize: () => ({ levels: [] }) },
    },
    {
      provide: SelectingService,
      useValue: { sanitize: () => SELECTION },
    },
    {
      provide: TagsService,
      useValue: {
        index: vi.fn<() => Promise<TagIndex>>().mockResolvedValue(index),
      },
    },
  ];
}

describe(EventsReadService, () => {
  let index: TagIndex;
  let service: EventsReadService;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: service } = await buildTestingModule(EventsReadService, {
      providers: providersFor(index),
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsReadService, {
      providers: providersFor(index),
    });

    expect(instance).toBeInstanceOf(EventsReadService);
  });

  it("answers the cleaned pieces of the query beside the ordered events", async () => {
    expect.hasAssertions();

    const read = await service.readSanitized({}, { groupsRequired: false });

    expect(read).toStrictEqual({
      index,
      ordered: { events: [], groups: [] },
      page: { limit: 100, page: 1 },
      selection: SELECTION,
    });
    expect(service.readFilter({}, index, { required: false })).toStrictEqual({
      dates: DATES,
      filter: null,
    });
  });

  it("builds the group tree unless the page is flat, or the options require it", async () => {
    expect.hasAssertions();

    const withGroups = async (
      flat: boolean,
      groupsRequired: boolean,
    ): Promise<unknown> => {
      readOrdered.mockClear();
      await service.readSanitized(
        { page: { flat, limit: 1, page: 1 } },
        { groupsRequired },
      );

      const options = (readOrdered.mock.lastCall ?? [])[2];

      return (options as { withGroups: boolean }).withGroups;
    };

    await expect(withGroups(false, false)).resolves.toBe(true);
    await expect(withGroups(true, false)).resolves.toBe(false);
    await expect(withGroups(true, true)).resolves.toBe(true);
  });
});
