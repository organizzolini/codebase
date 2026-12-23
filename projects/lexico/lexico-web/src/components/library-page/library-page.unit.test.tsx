import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LibraryPage } from "./library-page";

import type { ReactNode } from "react";

vi.hoisted(() => {
  vi.resetModules();
});

const navigate = vi.fn<(options: unknown) => void>();
const facets = { inscriptionTypes: [], materials: [], provinces: [] };
let library = { authors: [], pageCount: 3, totalCount: 60 };
let search: { page?: number } = {};

/** Renders the page with the current library and search. */
function renderPage(): void {
  render(
    <LibraryPage
      data={{ facets, library }}
      navigate={navigate}
      search={search}
    />,
  );
}

vi.mock("./hooks/use-library-pagination/use-library-pagination", () => ({
  useLibraryPagination: () => ({
    isPastEnd: (page: number, totalCount: number, pageCount: number) =>
      totalCount > 0 && page > pageCount,
  }),
}));
vi.mock("./components/library-toolbar/library-toolbar", () => ({
  LibraryToolbar: (
    properties: Readonly<{ onSearch: (search: string) => void }>,
  ) => (
    <button
      onClick={() => {
        properties.onSearch("vergil");
      }}
      type="button"
    >
      toolbar
    </button>
  ),
}));
vi.mock("./components/library-grid/library-grid", () => ({
  LibraryGrid: (): ReactNode => <p>grid</p>,
}));
vi.mock("./components/library-no-results/library-no-results", () => ({
  LibraryNoResults: (): ReactNode => <p>no results</p>,
}));
vi.mock("./components/library-pagination/library-pagination", () => ({
  LibraryPagination: (): ReactNode => <p>pagination</p>,
}));
vi.mock("./components/library-past-end/library-past-end", () => ({
  LibraryPastEnd: (): ReactNode => <p>past the end</p>,
}));

describe(LibraryPage, () => {
  beforeEach(() => {
    navigate.mockClear();
    library = { authors: [], pageCount: 3, totalCount: 60 };
    search = {};
  });

  it("applies its class name", () => {
    render(
      <LibraryPage
        className="library-page"
        data={{ facets, library }}
        navigate={navigate}
        search={search}
      />,
    );

    expect(screen.getByTestId("library-page").className).toBe("library-page");
  });

  it("shows the grid and its pages when the library has authors", () => {
    renderPage();

    expect(screen.getByText("grid")).toBeDefined();
    expect(screen.getByText("pagination")).toBeDefined();
  });

  it("says so when nothing matched", () => {
    library = { authors: [], pageCount: 0, totalCount: 0 };
    renderPage();

    expect(screen.getByText("no results")).toBeDefined();
  });

  it("offers the last page when the URL asks past the end", () => {
    search = { page: 9 };
    renderPage();

    expect(screen.getByText("past the end")).toBeDefined();
  });

  it("puts a new search in the URL and starts over from the first page", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "toolbar" }));

    const [options] = navigate.mock.calls[0] as [
      { search: (previous: object) => object },
    ];

    expect(options.search({ page: 2 })).toStrictEqual({
      page: undefined,
      search: "vergil",
    });
  });
});
