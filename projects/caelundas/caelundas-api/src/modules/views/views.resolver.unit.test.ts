import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_VIEW_ID } from "./views.constants";
import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

import type { EventFilterRuleEntity } from "../filtering/modules/filterable/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/filterable/event-filter.entities";
import type { GraphQLData } from "@codebase/interface";

/** Collects every rule nested inside a GraphQL filter group. */
function collectRules(
  group: GraphQLData<EventFilterGroupEntity>,
): GraphQLData<EventFilterRuleEntity>[] {
  return [
    ...(group.rules ?? []),
    ...(group.groups ?? []).flatMap((child) => collectRules(child)),
  ];
}

describe(ViewsResolver, () => {
  let resolver: ViewsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(ViewsResolver, {
      providers: [ViewsService],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ViewsResolver, {
      providers: [{ provide: ViewsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(ViewsResolver);
  });

  it("returns Highlights from defaultView with aspect_simple_major under tag:aspect", () => {
    expect.hasAssertions();

    const defaultView = resolver.defaultView();

    expect(defaultView?.id).toBe(DEFAULT_VIEW_ID);
    expect(defaultView?.name).toBe("Highlights");
    expect(defaultView?.filter.groups?.[0]?.groups?.[0]?.rules).toStrictEqual([
      {
        negated: false,
        operator: "is_any_of",
        path: ["tag:aspect"],
        values: ["aspect_simple_major"],
      },
      {
        negated: false,
        operator: "is_none_of",
        path: ["tag:body"],
        values: ["body_luminary_moon"],
      },
    ]);
  });

  it("serves every view directly from tag keys without resolving tag names", () => {
    expect.hasAssertions();

    const views = resolver.views();
    const rules = views.flatMap((view) => collectRules(view.filter));

    expect(views.map(({ id }) => id)).toStrictEqual([
      "highlights",
      "major-aspects",
      "aspects-without-the-moon",
      "aspect-patterns",
      "planet-sign-events",
      "planetary-cycles",
      "daily-cycles",
    ]);

    for (const rule of rules) {
      expect(rule.path[0]).toMatch(/^tag:[a-z]+$/u);

      for (const value of rule.values ?? []) {
        expect(value).toMatch(/^[a-z]+(?:_[a-z\d-]+)+$/u);
      }
    }
  });

  it("answers null when no resolved view matches the default view id", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ViewsResolver, {
      providers: [{ provide: ViewsService, useValue: { listViews: () => [] } }],
    });

    expect(instance.defaultView()).toBeNull();
  });
});
