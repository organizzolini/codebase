import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  FIXTURE_CHARACTERISTICS,
  fixtureMeander,
} from "../../../testing/meanders-api";
import { createGroupFields } from "../gallery-controls/hooks/use-gallery-search/sequence-model.utilities";

import { GalleryBody } from "./gallery-body";

import type { GalleryBodyProperties } from "./gallery-body";

/** The properties the body needs, over three fixture meanders and no grouping. */
function properties(
  overrides: Partial<GalleryBodyProperties> = {},
  loading = false,
): GalleryBodyProperties {
  return {
    catalog: FIXTURE_CHARACTERISTICS,
    fields: createGroupFields(FIXTURE_CHARACTERISTICS),
    filter: undefined,
    grouping: [],
    groups: undefined,
    isFiltered: false,
    paging: {
      append: vi.fn<() => void>(),
      hasMore: false,
      isLoading: loading,
      loadError: undefined,
      meanders: [fixtureMeander(0), fixtureMeander(1), fixtureMeander(2)],
      next: vi.fn<() => void>(),
      pageCount: 1,
      previous: vi.fn<() => void>(),
      range: { first: 1, last: 1 },
      retry: vi.fn<() => void>(),
      select: vi.fn<(page: number) => void>(),
    },
    repeats: 12,
    size: 24,
    sorts: [],
    view: "grid",
    ...overrides,
  };
}

describe(GalleryBody, () => {
  it("applies its class name", () => {
    render(
      <GalleryBody
        {...properties()}
        className="gallery-body"
      />,
    );

    expect(screen.getByTestId("gallery-body").className).toBe("gallery-body");
  });

  it("shows the meanders as a flat gallery when they are not grouped", () => {
    render(<GalleryBody {...properties()} />);

    expect(screen.getAllByTestId("meander-card")).toHaveLength(3);
    expect(screen.getByTestId("gallery-end")).toBeDefined();
  });

  it("says a page is loading while one is being read", () => {
    render(<GalleryBody {...properties({}, true)} />);

    expect(screen.getByRole("status").textContent).toBe("Loading…");
  });
});
