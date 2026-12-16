import { render, renderHook, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Filters } from "@codebase/presentation";

import { FIXTURE_CHARACTERISTICS } from "../../../../../../../testing/meanders-api";
import { DEFAULT_FILTER_LINK } from "../../../../gallery-controls.constants";
import { createFilterFields } from "../../../../gallery-controls.utilities";
import { useFilterQueryFields } from "../../hooks/use-filter-query-fields/use-filter-query-fields";
import { useFilterWriting } from "../../hooks/use-filter-query/hooks/use-filter-writing/use-filter-writing";

import { FilterChipRow } from "./filter-chip-row";

import type {
  GalleryFilterQuery,
  GalleryFilterValue,
} from "../../../../gallery-controls.types";
import type { ReactNode } from "react";
const { toFilterQuery } = renderHook(() => useFilterWriting()).result.current;

const { createFilterQueryFields } = renderHook(() => useFilterQueryFields())
  .result.current;

const FIELDS = createFilterFields(FIXTURE_CHARACTERISTICS);

/** Puts what it holds in the Filters of the default link. */
function DefaultFilters(
  properties: Readonly<{ children: ReactNode }>,
): ReactNode {
  return (
    <Filters<GalleryFilterValue>
      fields={createFilterQueryFields(FIELDS)}
      onQueryChange={vi.fn<(query: GalleryFilterQuery) => void>()}
      query={toFilterQuery(DEFAULT_FILTER_LINK, FIELDS)}
    >
      {properties.children}
    </Filters>
  );
}

/** Renders the row inside the Filters holding a tree. */
function renderRow(query: GalleryFilterQuery): void {
  render(
    <Filters<GalleryFilterValue>
      fields={createFilterQueryFields(FIELDS)}
      onQueryChange={vi.fn<(query: GalleryFilterQuery) => void>()}
      query={query}
    >
      <FilterChipRow label="Filters" />
    </Filters>,
  );
}

describe(FilterChipRow, () => {
  it("applies its class name", () => {
    render(
      <FilterChipRow
        className="filter-chip-row"
        label="Filters"
      />,
      { wrapper: DefaultFilters },
    );

    expect(screen.getByTestId("filter-chip-row").className).toBe(
      "filter-chip-row",
    );
  });

  it("draws a chip for rows and repeats, and one for each rule, nested ones too", () => {
    renderRow(
      toFilterQuery(
        {
          ...DEFAULT_FILTER_LINK,
          filter: {
            combinator: "and",
            rules: [
              {
                combinator: "or",
                rules: [{ field: "isChain", operator: "is", value: true }],
              },
              { field: "junctionCount", operator: "gte", value: 3 },
            ],
          },
        },
        FIELDS,
      ),
    );

    const chips = within(
      screen.getByRole("group", { name: "Filters" }),
    ).getAllByRole("group");

    expect(chips).toHaveLength(4);
    expect(chips.map((chip) => chip.getAttribute("aria-label"))).toStrictEqual([
      expect.stringContaining("Rows"),
      expect.stringContaining("Repeats"),
      expect.stringContaining("Chain"),
      expect.stringContaining("Junction count"),
    ]);
  });

  it("draws nothing while the tree has no rules", () => {
    renderRow({ ...toFilterQuery(DEFAULT_FILTER_LINK, FIELDS), rules: [] });

    expect(
      within(screen.getByRole("group", { name: "Filters" })).queryAllByRole(
        "group",
      ),
    ).toHaveLength(0);
  });
});
