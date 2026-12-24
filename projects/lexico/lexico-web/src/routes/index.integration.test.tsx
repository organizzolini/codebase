import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { serveDictionaryApi } from "../../testing/dictionary-api";
import { getRouter } from "../router";

import { Route } from "./index";

describe("index", () => {
  it("opens the dictionary", async () => {
    serveDictionaryApi();
    const router = getRouter();
    await renderRoute(router, "/");

    await expect(
      screen.findByRole("heading", { level: 1, name: "Dictionary" }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/");
    expect(router.state.location.pathname).toBe("/dictionary");
    await settleGraphqlMockServer();
  });
});
