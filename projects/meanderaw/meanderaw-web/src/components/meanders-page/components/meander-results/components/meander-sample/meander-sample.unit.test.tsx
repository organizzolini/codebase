import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { serveMeandersPageApi } from "../../../../../../../testing/meanders-page-api";
import { RouterWrapper } from "../../../../../../../testing/router-wrapper";

import { MeanderSample } from "./meander-sample";

import type { QueryState } from "@codebase/presentation";

const QUERY: QueryState = {
  display: [],
  grouping: { facets: ["pattern"] },
  layout: "list",
  selecting: { attributes: ["pattern"] },
};
const PATH = ["pattern/arcade"];

describe(MeanderSample, () => {
  it("applies its class name", async () => {
    serveMeandersPageApi();
    render(
      <MeanderSample
        className="meander-sample"
        path={PATH}
        query={QUERY}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("meander-sample").className).toBe(
      "meander-sample",
    );

    await settleGraphqlMockServer();
  });

  it("pictures the first meander, tiled past the end of its box", async () => {
    const api = serveMeandersPageApi();
    const { container } = render(
      <MeanderSample
        path={PATH}
        query={QUERY}
      />,
      { wrapper: RouterWrapper },
    );

    // Blank while it is read.
    expect(container.querySelector("img")).toBeNull();

    await waitFor(() => {
      expect(container.querySelector("img")).not.toBeNull();
    });

    const image = container.querySelector("img");

    // Decorative: the name beside it says what it is.
    expect(image?.alt).toBe("");
    expect(Number(image?.width) / Number(image?.height)).toBeGreaterThan(3);
    expect(api.samples).toStrictEqual([
      {
        grouping: { facets: ["pattern"] },
        pagination: { page: 1, size: 1 },
        path: PATH,
      },
    ]);
  });

  it("asks nothing more when a change leaves the first meander alone", async () => {
    const api = serveMeandersPageApi();
    const { container, rerender } = render(
      <MeanderSample
        path={PATH}
        query={QUERY}
      />,
      { wrapper: RouterWrapper },
    );
    await waitFor(() => {
      expect(container.querySelector("img")).not.toBeNull();
    });

    rerender(
      <MeanderSample
        path={PATH}
        query={{ ...QUERY, layout: "table", open: { "pattern/arcade": 2 } }}
      />,
    );
    await settleGraphqlMockServer();

    expect(container.querySelector("img")).not.toBeNull();
    expect(api.samples).toHaveLength(1);
  });

  it("stays blank when there is none", async () => {
    serveMeandersPageApi().isEmpty = true;
    const { container } = render(
      <MeanderSample
        path={PATH}
        query={QUERY}
      />,
      { wrapper: RouterWrapper },
    );
    await settleGraphqlMockServer();

    expect(container.querySelector("img")).toBeNull();
  });
});
