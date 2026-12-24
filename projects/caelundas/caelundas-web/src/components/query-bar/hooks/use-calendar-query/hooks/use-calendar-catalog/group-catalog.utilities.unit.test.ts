import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  toDescribeLevel,
  toFilterAttributes,
  toGroupAttributes,
  toTitledOptions,
} from "./group-catalog.utilities";

const FIELDS = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "body_sun",
        name: "Sun",
        path: "body_sun",
      }),
    ],
  }),
  facet({ id: "during-day", isDerived: true, name: "During · Day" }),
]);

function describeLevel(): ReturnType<typeof toDescribeLevel> {
  return toDescribeLevel({
    fields: FIELDS,
    standing: [["body"], ["during_day"]],
    summarizeTags: vi.fn<
      Parameters<typeof toDescribeLevel>[0]["summarizeTags"]
    >(() => ({ label: "1 Body", names: ["Sun"] })),
  });
}

describe("the group catalog", () => {
  describe(toDescribeLevel, () => {
    it("names the default's own slugs Tags", () => {
      expect(describeLevel()(["during_day", "body"])?.name).toBe("Tags");
    });

    it("joins the root, the period and the tags of a mixed level", () => {
      expect(describeLevel()(["body/body_sun", "during_day"])).toMatchObject({
        name: "1 Body, During · Day",
        title: "Body › Sun, During · Day",
      });
    });

    it("names a root by itself, and nothing it does not know", () => {
      expect(describeLevel()(["body"])?.title).toBe("Body");
      expect(describeLevel()(["nothing"])).toBeUndefined();
    });
  });

  describe(toGroupAttributes, () => {
    it("gives a tag root its tags and a date edge its periods by the API's slug", () => {
      const attributes = toGroupAttributes(
        [
          {
            children: [
              {
                children: [{ name: "Sun", slug: "body_sun" }],
                name: "Body",
                slug: "body",
              },
              { name: "Sign", slug: "sign" },
            ],
            name: "Tag",
            slug: "tags",
          },
          {
            children: [
              {
                children: [{ name: "Day", slug: "during-day" }],
                name: "During",
                slug: "during",
              },
            ],
            name: "Date",
            slug: "date",
          },
        ],
        [],
      );

      expect(
        attributes.map(({ parents, slug, strips }) => [slug, parents, strips]),
      ).toStrictEqual([
        ["tags", undefined, []],
        ["body", ["tags"], ["group"]],
        ["sign", ["tags"], ["group"]],
        ["date", undefined, []],
        ["during", ["date"], []],
        ["during_day", ["during"], ["group"]],
      ]);
      expect(attributes[1]?.discrete?.options).toMatchObject([
        { slug: "body_sun" },
      ]);
      expect(attributes[2]).not.toHaveProperty("discrete");
    });

    it("lists a root's selectable tags beneath it, and no box where it is a folder", () => {
      const rows = [
        {
          children: [
            { name: "Body", slug: "body" },
            { name: "Sign", slug: "sign" },
          ],
          name: "Tag",
          slug: "tags",
        },
      ];
      const [, body, sign] = toGroupAttributes(rows, [
        {
          children: [{ name: "Sun", slug: "body_sun" }],
          name: "Body",
          slug: "body",
        },
        { folder: true, name: "Sign", slug: "sign" },
      ]);

      expect(body).toMatchObject({
        children: [{ slug: "body_sun" }],
        strips: ["group", "select"],
      });
      expect(sign).toMatchObject({ folder: true, strips: ["group", "select"] });
    });
  });

  describe(toTitledOptions, () => {
    it("titles only the rows beneath a root", () => {
      const [option] = toTitledOptions([
        {
          children: [{ name: "Sun", slug: "sun" }],
          name: "Star",
          slug: "star",
        },
      ]);

      expect(option).not.toHaveProperty("title");
      expect(option?.children?.[0]?.title).toBe("Star › Sun");
    });
  });

  describe(toFilterAttributes, () => {
    const sun = { name: "Sun", note: "1 event", slug: "body_sun" };
    const attributes = toFilterAttributes([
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
        name: "Tag",
        slug: "tags",
      },
    ]);

    it("lists each tag root under Tags, itself first among its picks unless it is a folder", () => {
      expect(attributes[0]).toMatchObject({
        category: "Tags",
        discrete: {
          options: [{ slug: "body" }, sun],
        },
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
    it("offers only the fields every calendar has without a tag root", () => {
      expect(toFilterAttributes([]).map(({ slug }) => slug)).toContain("hour");
    });

    it("names a level of a root by the root alone where its tag is named as it", () => {
      const describeTags = toDescribeLevel({
        fields: FIELDS,
        standing: [],
        summarizeTags: () => ({ label: "Body", names: ["Body"] }),
      });

      expect(describeTags(["body/body_sun"])).toMatchObject({
        name: "Body",
        title: "Body",
      });
    });

    it("lists a Date folder with no periods as the folder alone", () => {
      expect(
        toGroupAttributes(
          [
            {
              children: [{ name: "During", slug: "during" }],
              name: "Date",
              slug: "date",
            },
            { name: "Tag", slug: "tags" },
          ],
          [],
        ).map(({ slug }) => slug),
      ).toStrictEqual(["date", "during", "tags"]);
    });
  });
});
