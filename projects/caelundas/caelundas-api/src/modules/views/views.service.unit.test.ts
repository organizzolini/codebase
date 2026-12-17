import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_VIEW_ID, VIEWS } from "./views.constants";
import { ViewsService } from "./views.service";

import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { GraphQLData } from "@codebase/interface";

/** A tag root with a tag for each path beneath it, each id `root:path`. */
function facet(
  id: string,
  name: string,
  paths: string[],
): GraphQLData<EventFacetEntity> {
  return {
    icon: null,
    id,
    isDefaultGroup: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    name,
    note: null,
    slug: id,
    values: paths.map((path) => ({
      alsoUnder: [],
      count: 1,
      depth: path.split(" / ").length,
      icon: null,
      id: `${id}:${path}`,
      isDefaultGroup: true,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      label: path.split(" / ").at(-1) ?? path,
      name: path.split(" / ").at(-1) ?? path,
      note: null,
      path,
      slug: (path.split(" / ").at(-1) ?? path).toLowerCase(),
    })),
  };
}

const service = new ViewsService();

const FACETS = [
  facet("aspect", "Aspect", ["Simple / Major"]),
  facet("body", "Body", ["Luminary / Moon", "Luminary / Sun"]),
  facet("planetary", "Planetary", ["Direction"]),
  facet("sign", "Sign", ["Transit", "Transit / Full"]),
];

describe(ViewsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ViewsService);

    expect(instance).toBeInstanceOf(ViewsService);
  });

  it("names the tags of the data in place of the names it was written with", () => {
    expect.hasAssertions();

    const [highlights] = service.resolve(FACETS);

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
                    operator: "is_any_of",
                    path: ["tag:aspect"],
                    values: ["aspect:Simple / Major"],
                  },
                  {
                    operator: "is_none_of",
                    path: ["tag:body"],
                    values: ["body:Luminary / Moon"],
                  },
                ],
              },
              {
                combinator: "and",
                rules: [
                  {
                    operator: "is_any_of",
                    path: ["tag:sign"],
                    values: ["sign:Transit / Full"],
                  },
                  { path: ["tag:body"] },
                ],
              },
              {
                combinator: "or",
                rules: [
                  {
                    operator: "is_any_of",
                    path: ["tag:planetary"],
                    values: ["planetary:Direction"],
                  },
                ],
              },
            ],
          },
        ],
      },
      id: DEFAULT_VIEW_ID,
    });
  });

  it("leaves out the boundary moments the built-in views keep, when the data has them", () => {
    expect.hasAssertions();

    const [highlights] = service.resolve([
      ...FACETS,
      facet("temporality", "Temporality", ["Perfective / Boundary"]),
    ]);

    expect(highlights?.filter).toMatchObject({
      combinator: "and",
      rules: [
        {
          operator: "is_none_of",
          path: ["tag:temporality"],
          values: ["temporality:Perfective / Boundary"],
        },
      ],
    });
  });

  it("lists the views the data can serve, in menu order", () => {
    expect.hasAssertions();

    expect(service.resolve(FACETS).map(({ id }) => id)).toStrictEqual([
      "highlights",
      "major-aspects",
      "planet-sign-events",
      "planetary-cycles",
    ]);
  });

  it("resolves planet-sign events to filterable Transit leaves", () => {
    const sign = facet("sign", "Sign", [
      "Transit",
      "Transit / Full",
      "Transit / Decan / First Decan",
      "Transit / Decan / Second Decan",
      "Transit / Decan / Third Decan",
      "Transit / Half / First Half",
      "Transit / Half / Second Half",
    ]);
    const view = service
      .resolve([sign])
      .find(({ id }) => id === "planet-sign-events");

    expect(view?.filter.groups?.[0]?.rules?.[0]?.values).toStrictEqual([
      "sign:Transit / Full",
      "sign:Transit / Decan / First Decan",
      "sign:Transit / Decan / Second Decan",
      "sign:Transit / Decan / Third Decan",
      "sign:Transit / Half / First Half",
      "sign:Transit / Half / Second Half",
    ]);
  });

  it("leaves out an and whose kept condition the data cannot name", () => {
    expect.hasAssertions();

    expect(
      service.resolve(FACETS.slice(1, 2)).map(({ id }) => id),
    ).not.toContain("major-aspects");
  });

  it("keeps an and whose only missing condition is an exclusion", () => {
    expect.hasAssertions();

    expect(service.resolve(FACETS.slice(0, 1)).map(({ id }) => id)).toContain(
      "major-aspects",
    );
  });

  it("keeps the or's other conditions when one cannot be named", () => {
    expect.hasAssertions();

    const [highlights] = service.resolve(FACETS.slice(2, 3));

    expect(highlights?.id).toBe(DEFAULT_VIEW_ID);
    expect(highlights?.filter.groups).toHaveLength(1);
    expect(highlights?.filter.rules).toStrictEqual([]);
  });

  it("answers nothing for data that has none of the tags", () => {
    expect.hasAssertions();

    expect(service.resolve([])).toStrictEqual([]);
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
