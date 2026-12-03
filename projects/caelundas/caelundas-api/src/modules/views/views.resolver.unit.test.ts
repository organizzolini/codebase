import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventsService } from "../events/events.service";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";

import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { ResolvedPreset } from "./views.types";

const findFacets =
  vi.fn<(...parameters: unknown[]) => Promise<EventFacetEntity[]>>();
const resolve = vi.fn<(facets: unknown) => ResolvedPreset[]>();

/** A resolved view, the fields a test does not set left at their defaults. */
function view(id: string): ResolvedPreset {
  return {
    description: "Everything notable",
    filter: { combinator: EventFilterCombinator.AND, groups: [], rules: [] },
    id,
    name: id,
  };
}

describe(ViewsResolver, () => {
  let resolver: ViewsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(ViewsResolver, {
      providers: [
        { provide: EventsService, useValue: { findFacets } },
        { provide: ViewsService, useValue: { resolve } },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ViewsResolver, {
      providers: [
        { provide: EventsService, useValue: {} },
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

    await expect(resolver.views()).resolves.toBe(resolved);
    expect(findFacets).toHaveBeenLastCalledWith();
    expect(resolve).toHaveBeenLastCalledWith(facets);
  });

  it("serves the presets beside the views, from the same resolution", async () => {
    expect.hasAssertions();

    const resolved = [view("major-aspects"), view("highlights")];

    findFacets.mockResolvedValue([]);
    resolve.mockReturnValue(resolved);

    await expect(resolver.presets()).resolves.toBe(resolved);
    await expect(resolver.defaultPreset()).resolves.toBe(resolved[1]);
    await expect(resolver.defaultView()).resolves.toBe(resolved[1]);
  });

  it("answers no default view or preset when the data cannot serve it", async () => {
    expect.hasAssertions();

    findFacets.mockResolvedValue([]);
    resolve.mockReturnValue([]);

    await expect(resolver.defaultView()).resolves.toBeNull();
    await expect(resolver.defaultPreset()).resolves.toBeNull();
  });
});
