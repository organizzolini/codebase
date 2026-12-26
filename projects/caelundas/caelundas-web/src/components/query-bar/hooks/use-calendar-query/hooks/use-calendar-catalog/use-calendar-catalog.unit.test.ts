import { readFileSync } from "node:fs";
import path from "node:path";

import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { OPENING_VIEW_ID, VIEWS } from "./calendar-views.constants";
import { useCalendarCatalog } from "./use-calendar-catalog";

const WITHOUT_MOON_OR_MINOR = [
  ["body-type", "IS_NONE_OF", ["body-type-asteroid", "body-type-point"]],
  ["body", "IS_NONE_OF", ["body-moon"]],
];

/** The rule keeping events of some kinds. */
function kinds(...names: string[]): unknown[] {
  return [
    "event-subtype",
    "IS_ANY_OF",
    names.map((name) => `event-subtype-${name}`),
  ];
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
      ["sign-portion", "IS_ANY_OF", ["sign-portion-whole"]],
    ],
  },
  {
    fields: ["direction"],
    id: "retrogrades",
    rules: [["direction", "IS_ANY_OF", ["direction"]]],
  },
  {
    fields: ["event-subtype", "year-division"],
    id: "solar",
    rules: [kinds("solar-year", "solar-apsis")],
  },
  {
    fields: ["event-subtype"],
    id: "terrestrial",
    rules: [kinds("solar-day", "lunar-day", "twilight")],
  },
  {
    fields: ["event-subtype"],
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

/** The taxonomy `caelundas-cli` declares, one attribute a line. */
const TAXONOMY = readFileSync(
  path.resolve(
    process.cwd(),
    "../caelundas-cli/testing/support/attribute-taxonomy.txt",
  ),
  "utf8",
);

/** Every source but tests; the date facet writes no key. */
const SOURCES = import.meta.glob<string>(
  [
    "../../../../../../**/*.{ts,tsx}",
    "!**/*.test.{ts,tsx}",
    "!**/date-facet/**",
  ],
  { eager: true, import: "default", query: "?raw" },
);

const slug = (name: string): string =>
  name.toLowerCase().replaceAll(/[^\da-z]+/gu, "-");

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
          ["temporality", "IS_NONE_OF", ["temporality-boundary"]],
        ]);
        expect(search?.group).toStrictEqual(fields.map((field) => [field]));
        expect(search?.sort).toStrictEqual(
          sort.map((field) => ({ field, order: "ASCENDING" })),
        );
      },
    );
  });

  describe("the attribute keys the site writes", () => {
    const attributes = TAXONOMY.trim()
      .split("\n")
      .map((line) => {
        const [, name = "", values = ""] = /\/ (.+?): (.+)$/u.exec(line) ?? [];

        return {
          name,
          values: values
            .split(", ")
            .map((value) => value.replace(/ \[.*\]$/u, "")),
        };
      });
    const written = (pattern: RegExp): string[] =>
      Object.values(SOURCES).flatMap((source) =>
        [...source.matchAll(pattern)].map(([, found = ""]) => found),
      );

    it("are all keys the taxonomy holds", () => {
      const slugs = new Set(attributes.map(({ name }) => slug(name)));
      const keys = new Set(
        attributes.flatMap(({ name, values }) =>
          values.map((value) => `${slug(name)}-${slug(value)}`),
        ),
      );
      // A key opens with its field's slug; a field's own slug is no value of another.
      const unknown = written(
        /["'`]([a-z][\da-z]*(?:-[\da-z]+)+)["'`]/gu,
      ).filter(
        (key) =>
          [...slugs].some((field) => key.startsWith(`${field}-`)) &&
          !slugs.has(key) &&
          !keys.has(key),
      );

      expect(keys.size).toBeGreaterThan(0);
      expect(written(/["'`](event-subtype-[a-z-]+)["'`]/gu)).not.toStrictEqual(
        [],
      );
      expect(unknown).toStrictEqual([]);
    });

    it("name only values their attribute has", () => {
      const names = new Set(
        attributes.flatMap(({ name, values }) =>
          values.map((value) => `${name} / ${value}`),
        ),
      );
      const titles = new Set(attributes.map(({ name }) => name));
      const unknown = written(/"([A-Z][\w ]+ \/ [^"]+)"/gu).filter(
        (name) =>
          titles.has(name.slice(0, name.indexOf(" / "))) && !names.has(name),
      );

      expect(unknown).toStrictEqual([]);
    });
  });
});
