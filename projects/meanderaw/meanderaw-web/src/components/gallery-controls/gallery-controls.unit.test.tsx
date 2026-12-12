import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../testing/meanders-api";
import { useGallerySearch } from "../../hooks/use-gallery-search/use-gallery-search";
import { DEFAULT_ROWS_FILTER } from "../filter-model/filter-model.constants";

import { createGroupFields } from "./components/gallery-group-by/gallery-group-by.utilities";
import { GalleryControls } from "./gallery-controls";

import type { GalleryControlsProperties } from "./gallery-controls";

vi.mock(import("../../hooks/use-gallery-search/use-gallery-search"));

/** The properties the controls need, over the fixture catalog and no state. */
function properties(
  overrides: Partial<GalleryControlsProperties> = {},
): GalleryControlsProperties {
  return {
    characteristics: FIXTURE_CHARACTERISTICS,
    groupFields: createGroupFields(FIXTURE_CHARACTERISTICS),
    grouping: [],
    link: { filter: undefined, repeats: 12, rows: DEFAULT_ROWS_FILTER },
    page: {
      edges: [],
      pageInfo: { endCursor: null, hasNextPage: false },
      totalCount: 0,
    },
    paging: {
      append: vi.fn<() => void>(),
      hasMore: false,
      isLoading: false,
      loadError: undefined,
      meanders: [],
      next: vi.fn<() => void>(),
      pageCount: 1,
      previous: vi.fn<() => void>(),
      range: { first: 1, last: 1 },
      retry: vi.fn<() => void>(),
      select: vi.fn<(page: number) => void>(),
    },
    size: 24,
    sorts: [],
    view: "grid",
    ...overrides,
  };
}

describe(GalleryControls, () => {
  it("renders the view, group, sort, filter and pager controls", () => {
    vi.mocked(useGallerySearch).mockReturnValue({
      group: undefined,
      handleFilterChange: vi.fn<() => void>(),
      handleGroupChange: vi.fn<() => void>(),
      handleSizeChange: vi.fn<() => void>(),
      handleSortChange: vi.fn<() => void>(),
      handleViewApply: vi.fn<() => void>(),
      repeats: 12,
      size: 24,
      sorts: [],
      view: "grid",
    } as unknown as ReturnType<typeof useGallerySearch>);
    render(<GalleryControls {...properties()} />);

    expect(screen.getByTestId("gallery-view")).toBeDefined();
    expect(screen.getByTestId("gallery-group-by")).toBeDefined();
    expect(screen.getByTestId("gallery-sort")).toBeDefined();
    expect(screen.getByTestId("gallery-filters")).toBeDefined();
    expect(screen.getByTestId("gallery-pager")).toBeDefined();
  });
});
