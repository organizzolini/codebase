import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../testing/meanders-api";

import { GalleryControls } from "./gallery-controls";
import { DEFAULT_ROWS_FILTER } from "./gallery-controls.constants";
import { createGroupFields } from "./hooks/use-gallery-search/sequence-model.utilities";
import { useGallerySearch } from "./hooks/use-gallery-search/use-gallery-search";

import type { GalleryControlsProperties } from "./gallery-controls";
import type { UseGallerySearchResult } from "./hooks/use-gallery-search/use-gallery-search.types";

vi.hoisted(() => {
  vi.resetModules();
});

vi.mock(import("./hooks/use-gallery-search/use-gallery-search"));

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

/** What the search hook hands back, with each handler a spy. */
function searchResult(): UseGallerySearchResult {
  return {
    group: undefined,
    handleFilterChange: vi.fn<UseGallerySearchResult["handleFilterChange"]>(),
    handleGroupChange: vi.fn<UseGallerySearchResult["handleGroupChange"]>(),
    handleSizeChange: vi.fn<UseGallerySearchResult["handleSizeChange"]>(),
    handleSortChange: vi.fn<UseGallerySearchResult["handleSortChange"]>(),
    handleViewApply: vi.fn<UseGallerySearchResult["handleViewApply"]>(),
    repeats: 12,
    size: 24,
    sorts: [],
    view: "grid",
  };
}

describe(GalleryControls, () => {
  it("applies its class name", () => {
    vi.mocked(useGallerySearch).mockReturnValue(searchResult());
    render(
      <GalleryControls
        {...properties()}
        className="gallery-controls"
      />,
    );

    expect(screen.getByTestId("gallery-controls").className).toBe(
      "gallery-controls",
    );
  });

  it("renders the view, group, sort, filter and pager controls", () => {
    vi.mocked(useGallerySearch).mockReturnValue(searchResult());
    render(<GalleryControls {...properties()} />);

    expect(screen.getByTestId("gallery-view")).toBeDefined();
    expect(screen.getByTestId("gallery-group-by")).toBeDefined();
    expect(screen.getByTestId("gallery-sort")).toBeDefined();
    expect(screen.getByTestId("gallery-filters")).toBeDefined();
    expect(screen.getByTestId("gallery-pager")).toBeDefined();
  });

  it("hands the pager the total of the page it is given", () => {
    vi.mocked(useGallerySearch).mockReturnValue(searchResult());
    const { page } = properties();
    render(
      <GalleryControls
        {...properties({ page: { ...page, totalCount: 240 } })}
      />,
    );

    expect(screen.getByTestId("gallery-pager").textContent).toMatch(/of 240/u);
  });
});
