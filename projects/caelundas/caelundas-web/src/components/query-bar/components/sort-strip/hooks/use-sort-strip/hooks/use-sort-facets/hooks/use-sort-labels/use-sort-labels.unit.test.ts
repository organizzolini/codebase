import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../../../../../../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useSortLabels } from "./use-sort-labels";

import type { QuerySortLevel } from "../../../../../../sort-strip.types";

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
        names: ["Simple"],
        path: "simple",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        names: ["Simple", "Major"],
        path: "simple_major",
      }),
    ],
  }),
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "sun",
        name: "Sun",
        names: ["Sun"],
        path: "sun",
      }),
    ],
  }),
]);
const NAME_ASC: QuerySortLevel = { sortDirection: "ASC", sortKey: "NAME" };
const COUNT_DESC: QuerySortLevel = {
  sortDirection: "DESC",
  sortKey: "COUNT",
};
const IN_SIMPLE: QuerySortLevel = {
  sortDirection: "ASC",
  sortKey: "TAG",
  tag: "simple",
};
const ASPECT: QuerySortLevel = {
  sortDirection: "ASC",
  sortKey: "TAG",
  tag: "tag:aspect",
};

const { getSortIcon, labelSort, listSortNames, pathSort } = renderHook(() =>
  useSortLabels(),
).result.current;

describe(useSortLabels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSortLabels());

    expect(result.current).toStrictEqual({
      getSortFacetIcon: expect.any(Function),
      getSortIcon: expect.any(Function),
      labelSort: expect.any(Function),
      labelSortFacet: expect.any(Function),
      listSortNames: expect.any(Function),
      pathSort: expect.any(Function),
    });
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
      expect(labelSort(COUNT_DESC, FIELDS)).toBe("Count");
    });

    it("names a tag root by its label, and a tag after its root", () => {
      expect(labelSort(ASPECT, FIELDS)).toBe("Aspect");
      expect(labelSort(IN_SIMPLE, FIELDS)).toBe("Simple");
    });

    it("names a tag the data lacks by its id, or a tag sort naming none by its key", () => {
      expect(labelSort({ ...IN_SIMPLE, tag: "gone" }, FIELDS)).toBe("gone");
      expect(labelSort({ sortDirection: "ASC", sortKey: "TAG" }, FIELDS)).toBe(
        "tag",
      );
    });

    it("names a key that is not a sort option by itself", () => {
      expect(
        labelSort({ sortDirection: "ASC", sortKey: "METRIC" }, FIELDS),
      ).toBe("metric");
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
        getSortIcon({ sortDirection: "ASC", sortKey: "METRIC" }, FIELDS),
      ).toBeUndefined();
    });
  });

  describe("listSortNames", () => {
    const context = { bySlug: CATALOG.bySlug, fields: [] };

    it("names a facet for each sort", () => {
      expect(
        listSortNames(
          [
            { sortDirection: "ASC", sortKey: "NAME" },
            { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
          ],
          false,
          context,
        ),
      ).toStrictEqual(["Name", "Events"]);
    });

    it("names the default sort Tag order", () => {
      expect(
        listSortNames(
          [{ sortDirection: "ASC", sortKey: "ORDER" }],
          true,
          context,
        ),
      ).toStrictEqual(["Tag order"]);
    });
  });
});
