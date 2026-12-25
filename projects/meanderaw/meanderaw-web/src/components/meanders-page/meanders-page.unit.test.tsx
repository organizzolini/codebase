import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { CATALOG } from "../../../testing/meanderaw-attributes";
import { serveMeandersPageApi } from "../../../testing/meanders-page-api";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { MeandersPage } from "./meanders-page";

describe(MeandersPage, () => {
  it("applies its class name", async () => {
    expect.hasAssertions();

    serveMeandersPageApi();
    render(
      <MeandersPage
        catalog={CATALOG}
        className="meanders-page"
        onChange={vi.fn<() => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(
      screen.findByRole("button", { name: /^Arcade /u }),
    ).resolves.toBeDefined();
    expect(screen.getByTestId("meanders-page").className).toBe("meanders-page");

    await settleGraphqlMockServer();
  });

  it("draws the meanders as a table", async () => {
    serveMeandersPageApi();
    render(
      <MeandersPage
        catalog={CATALOG}
        onChange={vi.fn<() => void>()}
        value={{ display: [], grouping: { levels: [] }, layout: "table" }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findByRole("rowheader")).resolves.toHaveProperty(
      "textContent",
      "04x02y6a6a6a6ar12",
    );

    await settleGraphqlMockServer();
  });
});
