import { renderHook } from "@testing-library/react";
import { HistoryIcon } from "lucide-react";
import { describe, expect, it } from "vitest";

import { AuthorEra } from "../../../../../../graphql/generated/operations";

import { useLibraryToolbar } from "./use-library-toolbar";

const {
  createLibraryFilterFields,
  isSameFilters,
  toCascaderItems,
  toFilterParameters,
  toFilterQuery,
} = renderHook(() => useLibraryToolbar()).result.current;

describe(useLibraryToolbar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryToolbar());

    expect(result.current).toStrictEqual({
      createLibraryFilterFields: expect.any(Function) as unknown,
      isSameFilters: expect.any(Function) as unknown,
      toCascaderItems: expect.any(Function) as unknown,
      toFilterParameters: expect.any(Function) as unknown,
      toFilterQuery: expect.any(Function) as unknown,
    });
  });

  it("matches equal filters", () => {
    expect(
      isSameFilters({ eras: [AuthorEra.Late] }, { eras: [AuthorEra.Late] }),
    ).toBe(true);
  });

  it("tells different filters apart", () => {
    expect(isSameFilters({ eras: [AuthorEra.Late] }, {})).toBe(false);
  });

  describe(toFilterQuery, () => {
    it("makes one rule for each filter that is set", () => {
      const query = toFilterQuery({
        authorYearsMinimum: -70,
        eras: [AuthorEra.Late],
      });

      expect(JSON.stringify(query)).toContain("rule-eras");
      expect(JSON.stringify(query)).toContain("rule-authorYears");
    });

    it("reads back as the filters it was built from", () => {
      const filters = { authorYearsMinimum: -70, eras: [AuthorEra.Late] };

      expect(toFilterParameters(toFilterQuery(filters))).toMatchObject(filters);
    });
  });

  describe(createLibraryFilterFields, () => {
    const facets = {
      inscriptionTypes: [],
      materials: [{ count: 1, value: "Lead" }],
      provinces: [],
    } as unknown as Parameters<typeof createLibraryFilterFields>[0];

    it("offers every filter once, with its options", () => {
      const fields = createLibraryFilterFields(facets, new Set());

      expect(fields.map((field) => field.id)).toContain("materials");
      expect(fields.every((field) => field.disabled !== true)).toBe(true);
    });

    it("disables a field already in use", () => {
      const fields = createLibraryFilterFields(facets, new Set(["eras"]));

      expect(fields.find((field) => field.id === "eras")?.disabled).toBe(true);
    });
  });

  describe(toCascaderItems, () => {
    it("keeps each option's wording and nests its children", () => {
      const items = toCascaderItems([
        {
          children: [{ icon: HistoryIcon, label: "Inner", value: "inner" }],
          icon: HistoryIcon,
          label: "Outer",
          value: "outer",
        },
      ]);

      expect(items[0]?.label).toBe("Outer");
      expect(items[0]?.children?.[0]?.value).toBe("inner");
    });
  });
});
