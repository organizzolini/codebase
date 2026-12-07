import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../testing/tag-index";
import { EventsService } from "../events/events.service";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";
import { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import { TagsService } from "../tags/tags.service";

import { ViewEntity } from "./view.entities";
import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type { ResolvedView } from "./views.types";

const findFacets =
  vi.fn<(...parameters: unknown[]) => Promise<EventFacetEntity[]>>();
const resolve = vi.fn<(facets: unknown) => ResolvedView[]>();

/** A resolved view, the fields a test does not set left at their defaults. */
function view(id: string): ResolvedView {
  return {
    description: "Everything notable",
    filter: Object.assign(new EventFilterGroupEntity(), {
      combinator: EventFilterCombinator.AND,
      groups: [],
      rules: [],
    }),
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
        { provide: EventsService, useValue: { findFacets } },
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
        { provide: EventsService, useValue: {} },
        { provide: TagsService, useValue: {} },
        { provide: ViewsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(ViewsResolver);
  });

  it("resolves the views against the tags of the whole dataset", async () => {
    expect.hasAssertions();

    const facets: EventFacetEntity[] = [];
    const resolved = [view("major-aspects"), view("highlights")];

    findFacets.mockResolvedValue(facets);
    resolve.mockReturnValue(resolved);

    await expect(resolver.views()).resolves.toStrictEqual(
      resolved.map((item) => Object.assign(new ViewEntity(), item)),
    );
    expect(findFacets).toHaveBeenLastCalledWith({}, null, index);
    expect(resolve).toHaveBeenLastCalledWith(facets);
  });

  it("serves the views and the default view from the same resolution", async () => {
    expect.hasAssertions();

    const resolved = [view("major-aspects"), view("highlights")];

    findFacets.mockResolvedValue([]);
    resolve.mockReturnValue(resolved);

    await expect(resolver.views()).resolves.toStrictEqual(
      resolved.map((item) => Object.assign(new ViewEntity(), item)),
    );
    await expect(resolver.defaultView()).resolves.toStrictEqual(
      Object.assign(new ViewEntity(), resolved[1]),
    );
  });

  it("answers no default view or view when the data cannot serve it", async () => {
    expect.hasAssertions();

    findFacets.mockResolvedValue([]);
    resolve.mockReturnValue([]);

    await expect(resolver.defaultView()).resolves.toBeNull();
  });
});
