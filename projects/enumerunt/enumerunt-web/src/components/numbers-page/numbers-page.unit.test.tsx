import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNumbersApi } from "../../../testing/api/numbers-api";
import { CATALOG } from "../../../testing/numbers-catalog";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { NumbersPage } from "./numbers-page";

import type { QueryState } from "@codebase/presentation";

describe(NumbersPage, () => {
  it("applies its class name", async () => {
    serveNumbersApi();

    render(
      <NumbersPage
        catalog={CATALOG}
        className="numbers-page"
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("numbers-page").className).toBe("numbers-page");
    await expect(screen.findByTestId("numbers-list")).resolves.toBeDefined();
  });

  it("draws the numbers under the query bar when nothing is grouped", async () => {
    serveNumbersApi();

    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("query-bar")).toBeDefined();
    await expect(screen.findByTestId("numbers-list")).resolves.toBeDefined();
  });

  it("draws headings when grouped", async () => {
    serveNumbersApi();

    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{
          display: [],
          grouping: { levels: ["parity"] },
          layout: "list",
        }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findAllByTestId("heading-item")).resolves.toHaveLength(
      2,
    );
  });
});
