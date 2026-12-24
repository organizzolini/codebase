import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facet } from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../../../../../../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useSortLabels } from "./use-sort-labels";

import type { QuerySortLevel } from "../../../../../../sort-strip.types";

const FIELDS = createEventGroupFields([
  facet({ id: "aspect", name: "Aspect" }),
  facet({ id: "body", name: "Body" }),
]);
const NAME_ASC: QuerySortLevel = { sortDirection: "ASC", sortKey: "NAME" };
const COUNT_DESC: QuerySortLevel = {
  sortDirection: "DESC",
  sortKey: "COUNT",
};
const ASPECT: QuerySortLevel = {
  sortDirection: "ASC",
  sortKey: "TAG",
  tag: "tag:aspect",
};

const { getSortIcon, labelSort, listSortNames } = renderHook(() =>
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
    });
  });

  describe("labelSort", () => {
    it("names a key by its label", () => {
      expect(labelSort(NAME_ASC, FIELDS)).toBe("Name");
      expect(labelSort(COUNT_DESC, FIELDS)).toBe("Count");
    });

    it("names a tag sort by its field's name", () => {
      expect(labelSort(ASPECT, FIELDS)).toBe("Aspect");
    });

    it("names a field the data lacks by its id, or a tag sort naming none by its key", () => {
      expect(labelSort({ ...ASPECT, tag: "gone" }, FIELDS)).toBe("gone");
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
    it("gives a key its icon, and a tag sort its field's", () => {
      expect(getSortIcon(NAME_ASC, FIELDS)).toBeDefined();
      expect(getSortIcon(ASPECT, FIELDS)).toBe(FIELDS[0]?.icon);
    });

    it("gives none to a field the data lacks", () => {
      expect(getSortIcon({ ...ASPECT, tag: "gone" }, FIELDS)).toBeUndefined();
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
