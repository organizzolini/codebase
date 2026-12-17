import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../../../../../testing/tags/tag-index";
import { CalendarEventsService } from "../../../calendar-events/calendar-events.service";
import { TagsService } from "../../../tags/tags.service";
import { EventFilterCombinator } from "../filterable/event-filter-combinator.entities";

import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../../../tags/tags.types";
import type { ResolvedView } from "./views.types";

const rankFacets = vi.fn<(index: TagIndex) => EventFacetEntity[]>();
const resolve = vi.fn<(facets: unknown) => ResolvedView[]>();

/** A resolved view, the fields a test does not set left at their defaults. */
function view(id: string): ResolvedView {
  return {
    description: "Everything notable",
    filter: { combinator: EventFilterCombinator.AND, groups: [], rules: [] },
    id,
    name: id,
  };
}

describe(ViewsResolver, () => {
  let resolver: ViewsResolver;
  let index: TagIndex;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: resolver } = await buildTestingModule(ViewsResolver, {
      providers: [
        { provide: CalendarEventsService, useValue: { rankFacets } },
        {
          provide: TagsService,
          useValue: {
            index: vi.fn<() => Promise<TagIndex>>().mockResolvedValue(index),
          },
        },
        { provide: ViewsService, useValue: { resolve } },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ViewsResolver, {
      providers: [
        { provide: CalendarEventsService, useValue: {} },
        { provide: TagsService, useValue: {} },
        { provide: ViewsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(ViewsResolver);
  });

  it("resolves the views against the tag index, reading no events", async () => {
    expect.hasAssertions();

    const facets: EventFacetEntity[] = [];
    const resolved = [view("major-aspects"), view("highlights")];

    rankFacets.mockReturnValue(facets);
    resolve.mockReturnValue(resolved);

    await expect(resolver.views()).resolves.toBe(resolved);
    expect(rankFacets).toHaveBeenLastCalledWith(index);
    expect(resolve).toHaveBeenLastCalledWith(facets);
  });

  it("serves the views and the default view from the same resolution", async () => {
    expect.hasAssertions();

    const resolved = [view("major-aspects"), view("highlights")];

    rankFacets.mockReturnValue([]);
    resolve.mockReturnValue(resolved);

    await expect(resolver.views()).resolves.toBe(resolved);
    await expect(resolver.defaultView()).resolves.toBe(resolved[1]);
  });

  it("answers no default view or view when the data cannot serve it", async () => {
    expect.hasAssertions();

    rankFacets.mockReturnValue([]);
    resolve.mockReturnValue([]);

    await expect(resolver.defaultView()).resolves.toBeNull();
  });
});
