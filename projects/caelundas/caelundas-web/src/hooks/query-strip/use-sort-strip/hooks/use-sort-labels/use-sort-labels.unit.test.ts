import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";

import { useSortLabels } from "./use-sort-labels";

import type { GroupSort } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

const FIELDS = createEventGroupFields([
  facet({
    id: "aspect",
    name: "Aspect",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "simple",
        name: "Simple",
        path: "Simple",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Simple / Major",
      }),
    ],
  }),
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({ count: 1, depth: 1, id: "sun", name: "Sun", path: "Sun" }),
    ],
  }),
]);
const NAME_ASC: GroupSort = { direction: "asc", key: "name" };
const COUNT_DESC: GroupSort = { direction: "desc", key: "count" };
const IN_SIMPLE: GroupSort = { direction: "asc", key: "tag", tag: "simple" };
const ASPECT: GroupSort = { direction: "asc", key: "tag", tag: "tag:aspect" };

const { getSortIcon, labelSort, listSortNames, pathSort } = renderHook(() =>
  useSortLabels(),
).result.current;

describe(useSortLabels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortLabels());

    expect(Object.keys(result.current)).toStrictEqual([
      "getSortChipIcon",
      "getSortIcon",
      "labelSort",
      "labelSortChip",
      "listSortNames",
      "pathSort",
    ]);
  });

  describe("pathSort", () => {
    it("writes a tag's root before it, and nothing for other sorts or a root", () => {
      expect(pathSort(IN_SIMPLE, FIELDS)).toBe("Aspect › Simple");
      expect(pathSort(ASPECT, FIELDS)).toBeUndefined();
      expect(pathSort(NAME_ASC, FIELDS)).toBeUndefined();
    });
  });

  describe("labelSort", () => {
    it("names a key by its label", () => {
      expect(labelSort(NAME_ASC, FIELDS)).toBe("Name");
      expect(labelSort(COUNT_DESC, FIELDS)).toBe("Event count");
    });

    it("names a tag root by its label, and a tag after its root", () => {
      expect(labelSort(ASPECT, FIELDS)).toBe("Aspect");
      expect(labelSort(IN_SIMPLE, FIELDS)).toBe("Simple");
    });

    it("names a tag the data lacks by its id, or a tag sort naming none by its key", () => {
      expect(labelSort({ ...IN_SIMPLE, tag: "gone" }, FIELDS)).toBe("gone");
      expect(labelSort({ direction: "asc", key: "tag" }, FIELDS)).toBe("tag");
    });

    it("names a key that is not a sort option by itself", () => {
      expect(labelSort({ direction: "asc", key: "metric" }, FIELDS)).toBe(
        "metric",
      );
    });
  });

  describe("getSortIcon", () => {
    it("gives a key its icon, and a tag its row's symbol", () => {
      expect(getSortIcon(NAME_ASC, FIELDS)).toBeDefined();
      expect(getSortIcon(ASPECT, FIELDS)).toBe(FIELDS[0]?.icon);
      expect(getSortIcon(IN_SIMPLE, FIELDS)).toBeDefined();
    });

    it("gives none to a tag the data lacks", () => {
      expect(
        getSortIcon({ ...IN_SIMPLE, tag: "gone" }, FIELDS),
      ).toBeUndefined();
    });

    it("gives none to a key that is not a sort option", () => {
      expect(
        getSortIcon({ direction: "asc", key: "metric" }, FIELDS),
      ).toBeUndefined();
    });
  });

  describe("listSortNames", () => {
    const context = { bySlug: CATALOG.bySlug, fields: [] };

    it("names a chip for each sort", () => {
      expect(
        listSortNames(
          [
            { direction: "asc", key: "name" },
            { direction: "desc", key: "metric", metric: "events" },
          ],
          false,
          context,
        ),
      ).toStrictEqual(["Name", "Events"]);
    });

    it("names the default sort Tags", () => {
      expect(
        listSortNames([{ direction: "asc", key: "order" }], true, context),
      ).toStrictEqual(["Tags"]);
    });
  });
});
