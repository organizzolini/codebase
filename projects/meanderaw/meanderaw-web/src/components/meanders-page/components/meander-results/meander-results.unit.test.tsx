import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { CATALOG } from "../../../../../testing/meanderaw-attributes";
import { serveMeandersPageApi } from "../../../../../testing/meanders-page-api";
import { RouterWrapper } from "../../../../../testing/router-wrapper";
import { useMeandersQuery } from "../../hooks/use-meanders-query/use-meanders-query";

import { MeanderResults } from "./meander-results";

import type { UseMeandersQueryResult } from "../../hooks/use-meanders-query/use-meanders-query.types";
import type { QueryState } from "@codebase/presentation";

/** What the route reads for a link. */
function queryOf(value: QueryState): UseMeandersQueryResult {
  const { result } = renderHook(
    () => useMeandersQuery(CATALOG, value, vi.fn<() => void>()),
    { wrapper: RouterWrapper },
  );

  return result.current;
}

describe(MeanderResults, () => {
  it("applies its class name", async () => {
    serveMeandersPageApi();
    render(
      <MeanderResults
        className="meander-results"
        query={queryOf({ display: [], layout: "list" })}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(
      screen.findByRole("button", { name: /^Arcade /u }),
    ).resolves.toBeDefined();
    expect(screen.getByTestId("meander-results").className).toBe(
      "meander-results",
    );

    await settleGraphqlMockServer();
  });

  it("says what a pattern looks like beside its name", async () => {
    serveMeandersPageApi();
    render(
      <MeanderResults query={queryOf({ display: [], layout: "list" })} />,
      { wrapper: RouterWrapper },
    );

    const heading = await screen.findByRole("button", { name: /^Arcade /u });

    expect(heading.textContent).toContain("Arches in a row.");

    await settleGraphqlMockServer();
  });

  it("draws only the name of a heading without a note", async () => {
    serveMeandersPageApi().note = null;
    render(
      <MeanderResults query={queryOf({ display: [], layout: "list" })} />,
      { wrapper: RouterWrapper },
    );

    const heading = await screen.findByRole("button", { name: /^Arcade /u });

    expect(heading.querySelector(".text-muted-foreground")).toBeNull();

    await settleGraphqlMockServer();
  });

  it("draws the meanders as a table", async () => {
    serveMeandersPageApi();
    render(
      <MeanderResults
        query={queryOf({
          display: [],
          grouping: { facets: [] },
          layout: "table",
        })}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findByRole("rowheader")).resolves.toHaveProperty(
      "textContent",
      "04x02y6a6a6a6ar12",
    );

    await settleGraphqlMockServer();
  });

  it("says a slug cannot be read, in place of the results", async () => {
    const api = serveMeandersPageApi();
    render(
      <MeanderResults
        query={queryOf({
          display: [],
          layout: "list",
          viewing: { view: "nope" },
        })}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(
      screen.findByText("No view is named nope."),
    ).resolves.toBeDefined();
    expect(api.facets).toHaveLength(0);
  });
});
