import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../testing/meanderaw-attributes";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { useMeandersQuery } from "./hooks/use-meanders-query/use-meanders-query";
import { MeandersPage } from "./meanders-page";

import type { UseMeandersQueryResult } from "./hooks/use-meanders-query/use-meanders-query.types";

/** What the route reads for a link naming nothing. */
function readQuery(): UseMeandersQueryResult {
  const { result } = renderHook(
    () =>
      useMeandersQuery(
        CATALOG,
        { display: [], layout: "list" },
        vi.fn<() => void>(),
      ),
    { wrapper: RouterWrapper },
  );

  return result.current;
}

describe(MeandersPage, () => {
  it("applies its class name", () => {
    render(
      <MeandersPage
        className="meanders-page"
        query={readQuery()}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("meanders-page").className).toBe("meanders-page");
  });

  it("names its layout List, as the other sites do", () => {
    render(<MeandersPage query={readQuery()} />, { wrapper: RouterWrapper });

    expect(screen.getByRole("group", { name: "Layout" }).textContent).toBe(
      "LayoutList",
    );
  });

  it("draws its results after the bar, where the floating bar follows them", () => {
    render(
      <MeandersPage query={readQuery()}>
        <p>Results</p>
      </MeandersPage>,
      { wrapper: RouterWrapper },
    );

    expect(
      screen
        .getByRole("group", { name: "Filter" })
        .compareDocumentPosition(screen.getByText("Results")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
