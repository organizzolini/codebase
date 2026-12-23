import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SearchPage } from "./search-page";

import type { LexemeResult } from "../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

vi.hoisted(() => {
  vi.resetModules();
});

const navigate = vi.fn<(options: unknown) => void>();
const recordSearch = vi.fn<(query: string) => void>();
const results = [{ forms: [], id: "lexeme-1" }] as unknown as LexemeResult[];

vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => false,
}));
vi.mock("../reader/hooks/use-lookup-history/use-lookup-history", () => ({
  useLookupHistory: () => ({ recordSearch }),
}));
vi.mock("./components/search-bar/search-bar", () => ({
  SearchBar: (properties: Readonly<{ onSearch: (query: string) => void }>) => (
    <button
      onClick={() => {
        properties.onSearch("amo");
      }}
      type="button"
    >
      search bar
    </button>
  ),
}));
vi.mock("./components/search-landing/search-landing", () => ({
  SearchLanding: (): ReactNode => <p>landing</p>,
}));
vi.mock("./components/search-results/search-results", () => ({
  SearchResults: (properties: Readonly<{ query: string }>): ReactNode => (
    <p>results for {properties.query}</p>
  ),
}));

describe(SearchPage, () => {
  beforeEach(() => {
    navigate.mockClear();
    recordSearch.mockClear();
  });

  it("applies its class name", () => {
    render(
      <SearchPage
        className="search-page"
        navigate={navigate}
        query=""
        results={results}
      />,
    );

    expect(screen.getByTestId("search-page").className).toBe("search-page");
  });

  it("shows the landing and records nothing without a query", () => {
    render(
      <SearchPage
        navigate={navigate}
        query=""
        results={results}
      />,
    );

    expect(screen.getByText("landing")).toBeDefined();
    expect(recordSearch).not.toHaveBeenCalled();
  });

  it("shows the results and records the search for a query", () => {
    render(
      <SearchPage
        navigate={navigate}
        query="amo"
        results={results}
      />,
    );

    expect(screen.getByText("results for amo")).toBeDefined();
    expect(recordSearch).toHaveBeenCalledWith("amo");
  });

  it("puts a new query in the URL, replacing the entry", () => {
    render(
      <SearchPage
        navigate={navigate}
        query=""
        results={results}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "search bar" }));

    expect(navigate).toHaveBeenCalledWith({
      replace: true,
      search: { query: "amo" },
    });
  });
});
