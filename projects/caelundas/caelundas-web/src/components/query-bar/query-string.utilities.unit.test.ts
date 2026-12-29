import { beforeAll, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { facet } from "../../../testing/calendar/calendar-builders";
import { findFacets } from "../calendar-frame/events-api.utilities";

import { createEventGroupFields } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { sortSchema } from "./query-string.constants";
import {
  defaultGroup,
  defaultPage,
  getSelectedColumnIds,
  isDefaultGroup,
  readDisplay,
  readSelectedColumns,
  readSelectedMetrics,
  toEventSelectInput,
} from "./query-string.utilities";

import type { EventGroupField } from "./hooks/use-group-query/event-groups.types";

describe("query string", () => {
  describe("sort schema", () => {
    it("reads levels spelled as the API takes them", () => {
      const levels = [{ field: "sign", order: "DESCENDING" }];

      expect(sortSchema.parse(levels)).toStrictEqual(levels);
    });

    it.each([
      [[{ direction: "asc", key: "name" }]],
      [[{ field: "name", order: "asc" }]],
      [[{ field: "", order: "ASCENDING" }]],
      [[{ attribute: "sign", field: "name", order: "ASCENDING" }]],
      [{ field: "name", order: "ASCENDING" }],
    ])("refuses %j", (value) => {
      expect(sortSchema.safeParse(value).success).toBe(false);
    });
  });

  describe(readDisplay, () => {
    it("reads what the page draws", () => {
      expect(readDisplay()).toStrictEqual({
        allDayMode: undefined,
        colors: true,
        compare: false,
        symbols: "glyphs",
      });
      expect(
        readDisplay(["emojis", "compare", "all-day-expanded"]),
      ).toStrictEqual({
        allDayMode: "expanded",
        colors: false,
        compare: true,
        symbols: "emojis",
      });
    });
  });

  describe(readSelectedColumns, () => {
    it("keeps the duration column apart from the duration metric", () => {
      const columns = { attributes: ["duration"] };

      expect(readSelectedColumns(columns)).toStrictEqual(["duration"]);
      expect(readSelectedMetrics(columns)).toBeUndefined();

      const selecting = { attributes: [], metrics: ["total-duration"] };

      expect(readSelectedColumns(selecting)).toBeUndefined();
      expect(readSelectedMetrics(selecting)).toStrictEqual(["duration"]);
    });
  });

  describe("default grouping", () => {
    let fields: EventGroupField[] = [];

    beforeAll(async () => {
      serveCalendarApi();
      fields = createEventGroupFields(
        await findFacets(createTestQueryClient()),
      );
    });

    describe(defaultGroup, () => {
      it("opens on Event Subtype alone", () => {
        expect(defaultGroup(fields)).toStrictEqual({
          levels: ["event-subtype"],
        });
      });

      it("leaves out a default field the Group menu does not offer", () => {
        expect(
          defaultGroup(
            createEventGroupFields([
              facet({ id: "hidden", isGroupable: false, name: "Hidden" }),
            ]),
          ),
        ).toStrictEqual({ levels: [] });
        expect(defaultGroup([])).toStrictEqual({ levels: [] });
      });
    });

    describe(isDefaultGroup, () => {
      it("takes only the default's own levels, in order", () => {
        const grouping = defaultGroup(fields);

        expect(isDefaultGroup(grouping, defaultGroup(fields))).toBe(true);
        expect(isDefaultGroup({ levels: [] }, grouping)).toBe(false);
        expect(
          isDefaultGroup({ levels: [...grouping.levels, "body"] }, grouping),
        ).toBe(false);
      });
    });
  });

  describe(defaultPage, () => {
    it("is the first page of a hundred rows", () => {
      expect(defaultPage()).toStrictEqual({ page: 1, size: 100 });
    });
  });

  describe("column scope utilities", () => {
    describe(getSelectedColumnIds, () => {
      it("is the columns the link names, else the defaults", () => {
        expect(getSelectedColumnIds(["end"])).toStrictEqual(["end"]);
        expect(getSelectedColumnIds(undefined)).toStrictEqual([
          "name",
          "start",
          "end",
        ]);
        expect(getSelectedColumnIds([])).toStrictEqual([
          "name",
          "start",
          "end",
        ]);
      });
    });

    describe(toEventSelectInput, () => {
      it("splits the columns shown into event columns and attributes", () => {
        expect(
          toEventSelectInput(["name", "body", "venus", "duration"], false),
        ).toStrictEqual({
          attributes: ["body", "venus"],
          columns: ["name", "duration"],
        });
      });

      it("selects the default columns and no attribute when the link names none", () => {
        expect(toEventSelectInput(undefined, false)).toStrictEqual({
          attributes: [],
          columns: ["name", "start", "end"],
        });
      });

      it("leaves the attributes whole when colors are on, which read them", () => {
        expect(toEventSelectInput(["name", "body"], true)).toStrictEqual({
          columns: ["name"],
        });
      });
    });
  });
});
