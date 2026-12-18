import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_VIEW_ID, VIEWS } from "./views.constants";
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

const service = new ViewsService();

describe(ViewsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ViewsService);

    expect(instance).toBeInstanceOf(ViewsService);
  });

  it("builds Highlights with tag keys for major aspects, sign stays, long cycles, Moon exclusion, and boundary exclusion", () => {
    expect.hasAssertions();

    const [highlights] = service.listViews();

    expect(highlights).toMatchObject({
      filter: {
        combinator: "and",
        groups: [
          {
            combinator: "or",
            groups: [
              {
                combinator: "and",
                rules: [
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
                ],
              },
              {
                combinator: "and",
                rules: [
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:sign"],
                    values: ["sign_transit_full"],
                  },
                  {
                    negated: false,
                    operator: "is_none_of",
                    path: ["tag:body"],
                    values: ["body_luminary_moon"],
                  },
                ],
              },
              {
                combinator: "or",
                rules: [
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:planetary"],
                    values: ["planetary_direction"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:planetary"],
                    values: ["planetary_synodic"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:eclipse"],
                    values: ["eclipse_solar"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:eclipse"],
                    values: ["eclipse_lunar"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:lunar"],
                    values: ["lunar_phase"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:lunar"],
                    values: ["lunar_apsides"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_quarters"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_eighths"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_hexadecan"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_interval"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_helios"],
                  },
                ],
              },
            ],
          },
        ],
        rules: [
          {
            negated: false,
            operator: "is_none_of",
            path: ["tag:temporality"],
            values: ["temporality_perfective_boundary"],
          },
        ],
      },
      id: DEFAULT_VIEW_ID,
    });
  });

  it("lists every view in menu order without dropping any", () => {
    expect.hasAssertions();

    expect(service.listViews().map(({ id }) => id)).toStrictEqual([
      "highlights",
      "major-aspects",
      "aspects-without-the-moon",
      "aspect-patterns",
      "planet-sign-events",
      "planetary-cycles",
      "daily-cycles",
    ]);
  });

  it("resolves planet-sign events to Transit leaf tag keys", () => {
    expect.hasAssertions();

    const view = service
      .listViews()
      .find(({ id }) => id === "planet-sign-events");

    expect(view?.filter.groups?.[0]?.rules?.[0]).toStrictEqual({
      negated: false,
      operator: "is_any_of",
      path: ["tag:sign"],
      values: [
        "sign_transit_full",
        "sign_transit_decan_first-decan",
        "sign_transit_decan_second-decan",
        "sign_transit_decan_third-decan",
        "sign_transit_half_first-half",
        "sign_transit_half_second-half",
      ],
    });
  });

  it("writes every rule across every view in tag keys rather than tag names", () => {
    expect.hasAssertions();

    const rules = service
      .listViews()
      .flatMap((view) => collectRules(view.filter));

    expect(rules.length).toBeGreaterThan(0);

    for (const rule of rules) {
      expect(rule.path).toHaveLength(1);
      expect(rule.path[0]).toMatch(/^tag:[a-z]+$/u);

      const root = rule.path[0]?.slice("tag:".length) ?? "";

      expect(rule.values?.length).toBeGreaterThan(0);

      for (const value of rule.values ?? []) {
        expect(value).toMatch(
          new RegExp(String.raw`^${root}(?:_[a-z\d-]+)+$`, "u"),
        );
      }
    }
  });

  it("offers each view once, with a name and a description", () => {
    expect.hasAssertions();

    const ids = VIEWS.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain(DEFAULT_VIEW_ID);

    for (const view of VIEWS) {
      expect(view.name).not.toBe("");
      expect(view.description).not.toBe("");
    }
  });
});
