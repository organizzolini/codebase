import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacet } from "./components/query-strip-facet/components/query-facet/query-facet";
import { QueryStrip } from "./query-strip";

import type { StripFold } from "./query-strip.types";

function createFold(isFolded: boolean): StripFold {
  return {
    isFolded,
    onFold: vi.fn<() => void>(),
    onUnfold: vi.fn<() => void>(),
  };
}

describe(QueryStrip, () => {
  it("applies its class name", () => {
    render(
      <QueryStrip
        className="query-strip"
        fold={undefined}
        names={[]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      />,
    );

    expect(screen.getByTestId("query-strip").className).toBe("query-strip");
  });

  it("leaves its box out of the toolbar's flow by default", () => {
    render(
      <QueryStrip
        fold={undefined}
        names={[]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      />,
    );

    expect(screen.getByTestId("query-strip").className).toBe("contents");
  });

  it("is a group named by its title", () => {
    render(
      <QueryStrip
        fold={undefined}
        names={[]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      />,
    );

    expect(screen.getByRole("group", { name: "Sort" })).toBeDefined();
  });

  it("draws its opener and facets while unfolded", () => {
    render(
      <QueryStrip
        fold={createFold(false)}
        names={["Name"]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      >
        <button type="button">Name</button>
      </QueryStrip>,
    );

    expect(screen.getByRole("button", { name: "Sort" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Name" })).toBeDefined();
    expect(screen.queryByTestId("query-facet-folded-button")).toBeNull();
  });

  it("draws the count in place of its facets once folded, which unfolds it", () => {
    const fold = createFold(true);

    render(
      <QueryStrip
        fold={fold}
        names={["Name", "Count"]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      >
        <button type="button">Name</button>
      </QueryStrip>,
    );

    expect(screen.queryByRole("button", { name: "Name" })).toBeNull();

    fireEvent.click(screen.getByTestId("query-facet-folded-button"));

    expect(fold.onUnfold).toHaveBeenCalledTimes(1);
  });

  it("stays plain when folded with no facet to fold", () => {
    render(
      <QueryStrip
        fold={createFold(true)}
        names={[]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      />,
    );

    expect(screen.queryByTestId("query-facet-folded-button")).toBeNull();
  });

  it("holds its facets as strip items beside its opener", () => {
    render(
      <QueryStrip
        fold={undefined}
        names={["Name", "Count"]}
        opener={<button type="button">Sort</button>}
        title="Sort"
      >
        <QueryFacet button={{ label: "Name" }} />
        <QueryFacet button={{ label: "Count" }} />
      </QueryStrip>,
    );

    expect(
      screen.getByTestId("query-strip").querySelectorAll("[data-strip-item]"),
    ).toHaveLength(3);
  });
});
