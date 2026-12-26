import { describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { HEADING_PREFIX } from "../../../use-facet-tree/use-facet-tree.constants";
import { createEventGroupFields } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  toDescribeLevel,
  toFilterAttributes,
  toGroupAttributes,
} from "./group-catalog.utilities";

const FIELDS = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [facetValue({ count: 1, id: "body_sun", name: "Sun" })],
  }),
  facet({ id: "end_day", isDerived: true, name: "End · Day" }),
]);

function describeLevel(): ReturnType<typeof toDescribeLevel> {
  return toDescribeLevel({
    fields: FIELDS,
    summarizeAttributes: vi.fn<
      Parameters<typeof toDescribeLevel>[0]["summarizeAttributes"]
    >(() => ({ label: "1 Body", names: ["Sun"] })),
  });
}

describe("the group catalog", () => {
  describe(toDescribeLevel, () => {
    it("joins the values and the period of a mixed level", () => {
      expect(describeLevel()(["body/body_sun", "end_day"])).toMatchObject({
        name: "1 Body, End · Day",
        title: "Body / Sun, End · Day",
      });
    });

    it("names a field by itself, and nothing it does not know", () => {
      expect(describeLevel()(["body"])?.title).toBe("Body");
      expect(describeLevel()(["nothing"])).toBeUndefined();
    });
  });

  describe(toGroupAttributes, () => {
    const rows = [
      {
        children: [
          {
            children: [{ name: "Sun", slug: "body_sun" }],
            name: "Body",
            slug: "body",
          },
          { name: "Sign", slug: "sign" },
        ],
        name: "Sky",
        slug: `${HEADING_PREFIX}Sky`,
      },
      { name: "Station", slug: "station" },
      {
        children: [
          {
            children: [{ name: "Day", slug: "end_day" }],
            name: "End",
            slug: "end",
          },
        ],
        name: "Date",
        slug: "date",
      },
    ];

    it("opens each heading over its fields, and gives a date edge its periods by the API's slug", () => {
      const attributes = toGroupAttributes(rows, []);

      expect(
        attributes.map(({ parents, slug, strips }) => [slug, parents, strips]),
      ).toStrictEqual([
        ["heading:Sky", undefined, []],
        ["body", ["heading:Sky"], ["group"]],
        ["sign", ["heading:Sky"], ["group"]],
        ["station", undefined, ["group"]],
        ["date", undefined, []],
        ["end", ["date"], []],
        ["end_day", ["end"], ["group"]],
      ]);
      expect(attributes[0]).toMatchObject({ defaultOpen: true });
      expect(attributes[1]?.discrete?.options).toMatchObject([
        { slug: "body_sun" },
      ]);
      expect(attributes[2]).not.toHaveProperty("discrete");
    });

    it("offers Select the selectable fields alone", () => {
      const [, body, sign] = toGroupAttributes(rows, [
        { name: "Body", slug: "body" },
      ]);

      expect(body?.strips).toStrictEqual(["group", "select"]);
      expect(sign?.strips).toStrictEqual(["group"]);
    });
  });

  describe(toFilterAttributes, () => {
    const sun = { name: "Sun", note: "1 event", slug: "body_sun" };
    const attributes = toFilterAttributes(
      [
        {
          children: [
            {
              children: [sun],
              keywords: ["Planet"],
              name: "Body",
              note: "What moves",
              slug: "body",
            },
            { children: [sun], folder: true, name: "Sign", slug: "sign" },
          ],
          name: "Sky",
          slug: `${HEADING_PREFIX}Sky`,
        },
      ],
      createEventGroupFields(DERIVED_FACETS),
    );

    it("offers the periods it can filter under the answer's names", () => {
      const fields = createEventGroupFields(
        [
          ["weekday", "Day of Week"],
          ["hour", "O'Clock"],
          ["decade", "Decade"],
        ].map(([period = "", periodName = ""]) =>
          facet({
            id: period,
            isDerived: true,
            isFilterable: period !== "decade",
            name: `Beginning / ${periodName}`,
            period,
            periodName,
          }),
        ),
      );

      expect(
        toFilterAttributes([], fields).map(({ name, slug }) => [slug, name]),
      ).toStrictEqual([
        ["weekday", "Day of Week"],
        ["hour", "O'Clock"],
        ["duration-minutes", "Duration (minutes)"],
        ["text", "Text"],
      ]);
    });

    it("lists each field under its heading, itself first among its picks unless it is a folder", () => {
      expect(attributes[0]).toMatchObject({
        category: "Sky",
        discrete: { options: [{ slug: "body" }, sun] },
        keywords: ["Planet"],
        name: "Body",
        note: "What moves",
        strips: ["filter"],
      });
      expect(
        (attributes[1]?.discrete?.options ?? []).map(({ slug }) => slug),
      ).toStrictEqual(["body_sun"]);
    });

    it("adds Weekday, Hour, Duration and Text, leaving the dates to the date range", () => {
      expect(attributes.slice(2).map(({ slug }) => slug)).toStrictEqual([
        "weekday",
        "hour",
        "duration-minutes",
        "text",
      ]);
    });
  });

  describe("a catalog with nothing to list", () => {
    it("offers only the fields every calendar has without an attribute field", () => {
      expect(toFilterAttributes([], []).map(({ slug }) => slug)).toContain(
        "text",
      );
    });

    it("lists a Date folder with no periods as the folder alone", () => {
      expect(
        toGroupAttributes(
          [
            {
              children: [{ name: "End", slug: "end" }],
              name: "Date",
              slug: "date",
            },
          ],
          [],
        ).map(({ slug }) => slug),
      ).toStrictEqual(["date", "end"]);
    });
  });
});
