import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { CATALOG } from "../../../testing/meanders-catalog";
import { serveMeandersPageApi } from "../../../testing/meanders-page-api";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { MeandersPage } from "./meanders-page";

describe(MeandersPage, () => {
  it("applies its class name over the headings", async () => {
    expect.hasAssertions();

    serveMeandersPageApi();
    render(
      <MeandersPage
        catalog={CATALOG}
        className="page"
        onChange={vi.fn<() => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(
      screen.findByRole("button", { name: /^Arcade /u }),
    ).resolves.toBeDefined();
    expect(screen.getByTestId("meanders-page").className).toBe("page");

    await settleGraphqlMockServer();
  });
});
