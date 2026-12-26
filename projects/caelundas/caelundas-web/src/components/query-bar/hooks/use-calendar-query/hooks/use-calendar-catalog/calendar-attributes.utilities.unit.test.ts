import { describe, expect, it } from "vitest";

import { SAMPLE_ROWS } from "../../../../../../../testing/calendar/calendar-builders";

import {
  expandQuery,
  toAttributeIcon,
  toLayoutAttributes,
} from "./calendar-attributes.utilities";

import type { LayoutContext } from "./use-calendar-catalog.types";
import type { Attribute } from "@codebase/presentation";

const offered = (
  context: LayoutContext,
  flag: "isGroupable" | "isSelectable" | "isSortable",
): string[] =>
  toLayoutAttributes(SAMPLE_ROWS, context)
    .filter((attribute) => attribute[flag] === true)
    .map(({ slug }) => slug);

const steps = (context: LayoutContext): unknown =>
  toLayoutAttributes(SAMPLE_ROWS, context)
    .find(({ slug }) => slug === "start")
    ?.groupingSteps?.map(({ slug }) => slug);

const root = (
  layout: LayoutContext["layout"],
  columns?: readonly string[],
): unknown =>
  expandQuery(
    {
      grouping: { levels: ["root-event", "root-body", "body"] },
      sorting: {
        levels: [
          { field: "root-body", order: "DESCENDING" },
          { field: "count", order: "ASCENDING" },
        ],
      },
    },
    toLayoutAttributes(SAMPLE_ROWS, { columns, layout }),
  );

describe("the calendar's attributes", () => {
  describe(toLayoutAttributes, () => {
    it("leaves a calendar no period to group by, and the timeline those that recur", () => {
      expect(steps({ layout: "calendar-month" })).toStrictEqual([]);
      expect(
        offered({ layout: "calendar-month" }, "isGroupable"),
      ).not.toContain("start");
      expect(steps({ layout: "timeline" })).toStrictEqual(["weekday", "hour"]);
      expect(steps({ layout: "table" })).toHaveLength(8);
    });

    it("selects only in the table, which has a name column", () => {
      expect(offered({ layout: "timeline" }, "isSelectable")).toStrictEqual([]);
      expect(offered({ layout: "table" }, "isSelectable")).toStrictEqual([
        "body",
        "body-class",
        "start",
        "end",
        "duration",
        "name",
      ]);
    });

    it("sorts the table by its columns, and a metric layout by no attribute", () => {
      expect(
        offered({ columns: ["body", "name"], layout: "table" }, "isSortable"),
      ).toStrictEqual(["body", "name"]);
      expect(offered({ layout: "charts" }, "isSortable")).toStrictEqual([]);
      expect(offered({}, "isSortable")).toStrictEqual([
        "body",
        "body-class",
        "start",
        "end",
        "duration",
      ]);
    });
  });

  describe(expandQuery, () => {
    it("writes each root out as what the layout offers, each once", () => {
      expect(root("calendar-month")).toStrictEqual({
        grouping: { levels: ["duration", "body", "body-class"] },
        sorting: {
          levels: [
            { field: "body", order: "DESCENDING" },
            { field: "body-class", order: "DESCENDING" },
            { field: "count", order: "ASCENDING" },
          ],
        },
      });
      expect(root("table", ["body"])).toStrictEqual({
        grouping: {
          levels: ["century", "end-century", "duration", "body", "body-class"],
        },
        sorting: {
          levels: [
            { field: "body", order: "DESCENDING" },
            { field: "count", order: "ASCENDING" },
          ],
        },
      });
    });

    it("leaves no grouping or sorting where a root has nothing to give", () => {
      expect(
        expandQuery(
          { sorting: { levels: [{ field: "root-body", order: "ASCENDING" }] } },
          toLayoutAttributes(SAMPLE_ROWS, { layout: "charts" }),
        ),
      ).toStrictEqual({ grouping: undefined, sorting: undefined });
    });

    it("keeps an unknown root as any unknown slug", () => {
      expect(
        expandQuery(
          {
            grouping: { levels: ["root-typo"] },
            sorting: { levels: [{ field: "root-typo", order: "ASCENDING" }] },
          },
          toLayoutAttributes(SAMPLE_ROWS, { layout: "timeline" }),
        ),
      ).toStrictEqual({
        grouping: { levels: ["root-typo"] },
        sorting: { levels: [{ field: "root-typo", order: "ASCENDING" }] },
      });
    });

    it("sorts by no more attributes than a sort takes", () => {
      const levels = Array.from({ length: 10 }, (_, at) => ({
        field: `held-${String(at)}`,
        order: "ASCENDING" as const,
      }));

      expect(
        expandQuery({ sorting: { levels } }, []).sorting?.levels,
      ).toHaveLength(8);
    });
  });

  describe(toAttributeIcon, () => {
    it("draws a sort's own icon, else the attribute's, and none for a bare root", () => {
      const attributes = toLayoutAttributes(SAMPLE_ROWS, {});
      const toIcon = toAttributeIcon(attributes, [
        { icon: "counted", name: "Count", slug: "count" },
      ]);
      const find = (wanted: string): Attribute => {
        const found = attributes.find(({ slug }) => slug === wanted);

        if (found === undefined) throw new Error(`No attribute ${wanted}.`);

        return found;
      };

      expect(toIcon({ ...find("body"), slug: "count" })).toBe("counted");
      expect(toIcon(find("body"))).toBeDefined();
      expect(toIcon(find("body-sun"))).toBeDefined();
      expect(toIcon({ ...find("root-body"), icon: null })).toBeUndefined();
    });
  });
});
