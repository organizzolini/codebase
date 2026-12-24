import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  toCatalogGroups,
  toDescribeLevel,
  toTagOptions,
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
      expect(describeLevel()(["body_sun", "during_day"])).toMatchObject({
        name: "1 Body, During · Day",
        title: "Body › Sun, During · Day",
      });
    });

    it("names a root by itself, and nothing it does not know", () => {
      expect(describeLevel()(["body"])?.title).toBe("Body");
      expect(describeLevel()(["nothing"])).toBeUndefined();
    });
  });

  describe(toCatalogGroups, () => {
    it("gives a tag root its tags and a date edge its periods by the API's slug", () => {
      const groups = toCatalogGroups([
        {
          children: [
            {
              children: [{ label: "Sun", value: "body_sun" }],
              label: "Body",
              value: "body",
            },
          ],
          label: "Tag",
          value: "tags",
        },
        {
          children: [
            {
              children: [{ label: "Day", value: "during-day" }],
              label: "During",
              value: "during",
            },
          ],
          label: "Date",
          value: "date",
        },
      ]);

      expect(groups[0]?.children?.[0]?.filters).toMatchObject([
        { slug: "body_sun" },
      ]);
      expect(groups[1]?.children?.[0]?.children).toMatchObject([
        { slug: "during_day" },
      ]);
    });
  });

  describe(toTagOptions, () => {
    it("titles only the rows beneath a root", () => {
      const [option] = toTagOptions([
        {
          children: [{ label: "Sun", value: "sun" }],
          label: "Star",
          value: "star",
        },
      ]);

      expect(option).not.toHaveProperty("title");
      expect(option?.children?.[0]?.title).toBe("Star › Sun");
    });
  });
});
