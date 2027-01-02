import { globSync, readFileSync } from "node:fs";
import path from "node:path";

import { render, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  SAMPLE_ROWS,
  valuedAttribute,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  CATALOG,
  getMetric,
} from "../../../../../../../testing/metrics/metric-catalog";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import {
  EMPTY_CATALOG,
  MetricCatalogContext,
} from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.constants";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import { SKYFIELD_PROJECTIONS } from "../../../use-layout-parameters/layout-names.constants";

import { OPENING_VIEW_ID, VIEWS } from "./calendar-views.constants";
import { useCalendarCatalog } from "./use-calendar-catalog";

import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { UseCalendarCatalogProperties } from "./use-calendar-catalog.types";
import type { Attribute, QueryCatalog } from "@codebase/presentation";
import type { PropsWithChildren } from "react";

const WITHOUT_MOON_OR_MINOR = [
  ["body-type", "not IS", ["body-type-asteroid", "body-type-point"]],
  ["body", "not IS", ["body-moon"]],
];

/** The rule keeping events of a type. */
function type(name: string): unknown[] {
  return ["kind", "IS", [`kind-${name}`]];
}

/** What each view but All Events holds: its rules, groups and sorts. */
const LINKS = [
  {
    fields: ["aspect-type", "body"],
    id: "aspects",
    rules: [type("aspect"), ...WITHOUT_MOON_OR_MINOR],
    sort: ["aspect-type"],
  },
  {
    fields: ["sign", "body"],
    id: OPENING_VIEW_ID,
    rules: [type("sign"), ["sign-portion", "IS", ["sign-portion-whole-sign"]]],
  },
  {
    fields: ["direction"],
    id: "retrogrades",
    rules: [["direction", "IS", ["direction"]]],
  },
  {
    fields: ["year-division"],
    id: "solar",
    rules: [type("solar")],
  },
  {
    fields: ["body"],
    id: "terrestrial",
    rules: [type("terrestrial")],
  },
  {
    fields: ["lunar-phase"],
    id: "lunar",
    rules: [type("lunar")],
  },
  {
    fields: ["synodic-phase", "body"],
    id: "synodic",
    rules: [["synodic-phase", "IS", ["synodic-phase"]]],
  },
  {
    fields: ["eclipse-type"],
    id: "eclipses",
    rules: [type("eclipse")],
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
const SOURCES = globSync("src/**/*.{ts,tsx}", {
  cwd: process.cwd(),
  exclude: ["**/*.test.{ts,tsx}", "**/date-facet/**"],
}).map((file) => readFileSync(path.resolve(process.cwd(), file), "utf8"));

const slug = (name: string): string =>
  name.toLowerCase().replaceAll(/[^\da-z]+/gu, "-");

/** The hook's catalog of the sample rows, under a metric catalog. */
function toCatalog(
  {
    layout = "timeline",
    query,
    selected,
    valuedAttributes = [],
  }: Readonly<
    Partial<UseCalendarCatalogProperties> & { selected?: readonly string[] }
  > = {},
  metricCatalog: MetricCatalog = CATALOG,
): QueryCatalog {
  const { result } = renderHook(
    () =>
      useCalendarCatalog({
        attributes: SAMPLE_ROWS,
        layout,
        query: {
          ...query,
          ...(selected && {
            selecting: { attributes: [], metrics: selected },
          }),
        },
        valuedAttributes,
      }),
    {
      wrapper: ({ children }: PropsWithChildren) =>
        createElement(MetricCatalogContext, { value: metricCatalog }, children),
    },
  );

  return result.current.catalog;
}

const sorts = (
  sources: NonNullable<Parameters<typeof toCatalog>[0]>,
): string[] => (toCatalog(sources).sorts ?? []).map(({ slug }) => slug);

describe(useCalendarCatalog, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () =>
        useCalendarCatalog({
          attributes: [],
          layout: "timeline",
          valuedAttributes: [],
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      catalog: expect.objectContaining({
        defaultSort: { field: "group", order: "ASCENDING" },
        isRanked: false,
      }),
    });
  });

  it("names what the query names while the attributes are unread", () => {
    const { result } = renderHook(() =>
      useCalendarCatalog({
        attributes: [],
        isUnread: true,
        layout: "table",
        query: { grouping: { facets: ["sign"] } },
        valuedAttributes: [],
      }),
    );

    expect(result.current.catalog.isLoading).toBe(true);
    expect(result.current.catalog.attributes.map(({ name }) => name)).toContain(
      "Sign",
    );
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
          search?.filtering?.rules.map((rule) => [
            rule.field,
            rule.negated === true ? `not ${rule.operator}` : rule.operator,
            rule.values,
          ]),
        ).toStrictEqual([
          ...rules,
          ["temporality", "not IS", ["temporality-boundary"]],
        ]);
        expect(search?.grouping?.facets).toStrictEqual(fields);
        expect(search?.sorting?.facets).toStrictEqual(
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
      SOURCES.flatMap((source) =>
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
      expect(written(/["'`](kind-[a-z-]+)["'`]/gu)).not.toStrictEqual([]);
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

  describe("the catalog of a layout", () => {
    it("defaults to the attribute order, ranking nothing, and caps what a sort stands for", () => {
      const catalog = toCatalog();

      expect(catalog.defaultSort).toStrictEqual({
        field: "group",
        order: "ASCENDING",
      });
      expect(catalog.isRanked).toBe(false);
      expect(catalog.limits).toMatchObject({ sortingAttributes: 8 });
      expect(catalog.requiresSelect).toBeUndefined();
      expect(catalog.metrics).toBeUndefined();
    });

    it("sorts by name and count beside the attributes, but in the table by its name column", () => {
      expect(sorts({})).toStrictEqual(["group", "name", "count"]);
      expect(sorts({ layout: "table" })).toStrictEqual(["group", "count"]);
    });

    it("sorts a metric layout by the name and each metric measured", () => {
      expect(sorts({ layout: "charts", selected: ["events"] })).toStrictEqual([
        "group",
        "name",
        "events",
      ]);
    });

    it("keeps a sort the layout does not offer, so it keeps its name", () => {
      expect(
        sorts({
          layout: "charts",
          query: {
            sorting: { facets: [{ field: "count", order: "ASCENDING" }] },
          },
        }),
      ).toStrictEqual(["group", "name", "count"]);
    });

    it("offers the metric layouts each metric under its unit, the Charts no date", () => {
      const totals = toCatalog({ layout: "totals" });
      const charts = toCatalog({ layout: "charts" });
      const [counts] = totals.metrics ?? [];

      expect(totals.metrics?.map(({ name }) => name)).toStrictEqual(
        METRIC_BRANCHES.map(({ label }) => label),
      );
      expect(
        counts?.children?.find(({ slug }) => slug === "events"),
      ).toMatchObject({
        name: "Events",
        note: getMetric("events").note,
      });
      expect(charts.metrics?.map(({ name }) => name)).not.toContain("Times");
      expect(totals.requiresSelect).toBe(true);
      expect(
        toCatalog({ layout: "totals" }, EMPTY_CATALOG).metrics,
      ).toStrictEqual([]);
    });

    it("offers the layout's displays, comparing disabled while grouped by dates", () => {
      const compare = toCatalog({
        layout: "charts",
        query: { grouping: { facets: ["end-day"] } },
      }).displays[2];

      expect(compare).toMatchObject({ disabled: true, slug: "compare" });
    });
  });

  describe("its view options", () => {
    it("writes what a view holds, leaving out a filter of no rules", () => {
      const [eclipses, everything] = toCatalog({
        valuedAttributes: [
          valuedAttribute({
            id: "kind",
            name: "Kind",
            values: [
              attributeValue({
                count: 1,
                id: "kind-eclipse",
                name: "Eclipse",
              }),
            ],
          }),
          valuedAttribute({
            id: "eclipse-type",
            name: "Eclipse Type",
            values: [
              attributeValue({
                count: 1,
                id: "eclipse-type-total-solar",
                name: "Total Solar",
              }),
            ],
          }),
        ],
      }).views.toSorted((left, right) => right.slug.localeCompare(left.slug));

      expect(everything).toMatchObject({
        name: "All Events",
        note: "Every event, with the default grouping and sort.",
        slug: "all-events",
      });
      expect(everything?.query).not.toHaveProperty("filtering");
      expect(eclipses).toMatchObject({
        query: { grouping: { facets: ["eclipse-type"] } },
        slug: "eclipses",
      });
    });
  });

  it("lists the nine projections under Skyfield, each found by its formal name", () => {
    const skyfield = toCatalog().layouts.find(
      ({ slug }) => slug === "skyfield",
    );
    const rows = skyfield?.children ?? [];

    expect(skyfield).toMatchObject({ folder: true, name: "Skyfield" });
    expect(
      rows.map(({ header, name, slug }) => [header, name, slug]),
    ).toStrictEqual([
      ["Circle", "Conformal azimuthal", "skyfield-stereographic"],
      ["Circle", "Equidistant azimuthal", "skyfield-azimuthalEquidistant"],
      ["Circle", "Equiareal azimuthal", "skyfield-lambertEqualArea"],
      ["Circle", "Orthographic azimuthal", "skyfield-orthographic"],
      ["Circle", "Gnomonic azimuthal", "skyfield-gnomonic"],
      ["Rectangle", "Equidistant cylindrical", "skyfield-equirectangular"],
      ["Rectangle", "Conformal cylindrical", "skyfield-mercator"],
      ["Oval", "Equiareal pseudocylindrical", "skyfield-mollweide"],
      ["Oval", "Equiareal pseudoazimuthal", "skyfield-hammer"],
    ]);
    expect(rows[1]?.keywords).toStrictEqual(["Azimuthal equidistant"]);
    expect(new Set(rows.map(({ icon }): unknown => icon)).size).toBe(9);
    expect(rows.map(({ note }) => note)).toStrictEqual(
      SKYFIELD_PROJECTIONS.map(({ note }) => note),
    );
  });

  describe("its icons", () => {
    it.each([
      ["calendar-year", "years-icon.svg"],
      ["calendar-month", "months-icon.svg"],
      ["calendar-week", "weeks-icon.svg"],
      ["calendar-day", "days-icon.svg"],
      ["timeline-year", "years-icon.svg"],
      ["timeline-month", "months-icon.svg"],
      ["timeline-week", "weeks-icon.svg"],
      ["timeline-day", "days-icon.svg"],
    ])("draws the layout %s with its period's glyph", (layout, iconFile) => {
      const option = toCatalog()
        .layouts.flatMap(({ children = [] }) => children)
        .find(({ slug }) => slug === layout);
      const { container } = render(createElement("div", null, option?.icon));

      expect(
        container.querySelector<HTMLElement>("[data-icon]")?.dataset["icon"],
      ).toBe(iconFile);
    });

    it("draws a sort's own icon, else the attribute's, and none for a bare root", () => {
      const catalog = toCatalog({ layout: "calendar-month" });
      const attributes = catalog.attributes;
      const counted = catalog.sorts?.find(({ slug }) => slug === "count")?.icon;
      const find = (wanted: string): Attribute => {
        const found = attributes.find(({ slug }) => slug === wanted);

        if (found === undefined) throw new Error(`No attribute ${wanted}.`);

        return found;
      };

      expect(counted).toBeDefined();
      expect(catalog.toIcon?.({ ...find("body"), slug: "count" })).toBe(
        counted,
      );
      expect(catalog.toIcon?.(find("body"))).toBeDefined();
      expect(catalog.toIcon?.(find("body-sun"))).toBeDefined();
      expect(
        catalog.toIcon?.({ ...find("root-body"), icon: null }),
      ).toBeUndefined();
    });
  });
});
