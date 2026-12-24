import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { OPENING_VIEW_ID, VIEWS } from "./calendar-views.constants";
import { useCalendarCatalog } from "./use-calendar-catalog";

const WITHOUT_MOON_OR_MINOR = [
  ["body-type", "IS_NONE_OF", ["body-type_asteroid", "body-type_point"]],
  ["body", "IS_NONE_OF", ["body_moon"]],
];

/** The rule keeping events of some kinds. */
function kinds(...names: string[]): unknown[] {
  return ["event-type", "IS_ANY_OF", names.map((name) => `event-type_${name}`)];
}

/** What each view but All Events holds: its rules, groups and sorts. */
const LINKS = [
  {
    fields: ["simple-aspect"],
    id: "aspects",
    rules: [kinds("simple-aspect"), ...WITHOUT_MOON_OR_MINOR],
    sort: ["simple-aspect", "body"],
  },
  {
    fields: ["compound-aspect"],
    id: "compound-aspects",
    rules: [kinds("compound-aspect"), ...WITHOUT_MOON_OR_MINOR],
    sort: ["compound-aspect", "body"],
  },
  {
    fields: ["sign", "body"],
    id: OPENING_VIEW_ID,
    rules: [
      kinds("sign-transit"),
      ["sign-portion", "IS_ANY_OF", ["sign-portion_whole"]],
    ],
  },
  {
    fields: ["direction"],
    id: "retrogrades",
    rules: [["direction", "IS_ANY_OF", ["direction"]]],
  },
  {
    fields: ["event-type", "year-division"],
    id: "solar",
    rules: [kinds("solar-year", "solar-apsis")],
  },
  {
    fields: ["event-type"],
    id: "terrestrial",
    rules: [kinds("solar-day", "lunar-day", "twilight")],
  },
  {
    fields: ["event-type"],
    id: "lunar",
    rules: [kinds("lunar-phase", "lunar-apsis")],
  },
  {
    fields: ["synodic-stage", "body"],
    id: "synodic",
    rules: [kinds("synodic-phase")],
  },
  {
    fields: ["eclipse"],
    id: "eclipses",
    rules: [["eclipse", "IS_ANY_OF", ["eclipse"]]],
  },
];

describe(useCalendarCatalog, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useCalendarCatalog({ facets: [], layout: "timeline" }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      catalog: expect.objectContaining({
        defaultSort: { field: "group", order: "ASCENDING" },
      }),
      filterCatalog: expect.objectContaining({ attributes: expect.anything() }),
    });
  });

  describe("its preset views", () => {
    it("names every view but All Events in the table of links", () => {
      expect(
        VIEWS.map((view) => view.id).filter((id) => id !== "all-events"),
      ).toStrictEqual(LINKS.map((link) => link.id));
    });

    it.each(LINKS)(
      "holds only its own fields in the $id view, without the boundaries",
      ({ fields, id, rules, sort = fields }) => {
        const search = VIEWS.find((view) => view.id === id)?.search;

        expect(
          search?.filter?.map((rule) => [
            rule.field,
            rule.operator,
            rule.values,
          ]),
        ).toStrictEqual([
          ...rules,
          ["temporality", "IS_NONE_OF", ["temporality_boundary"]],
        ]);
        expect(search?.group).toStrictEqual(fields.map((field) => [field]));
        expect(search?.sort).toStrictEqual(
          sort.map((field) => ({ field, order: "ASCENDING" })),
        );
      },
    );
  });
});
