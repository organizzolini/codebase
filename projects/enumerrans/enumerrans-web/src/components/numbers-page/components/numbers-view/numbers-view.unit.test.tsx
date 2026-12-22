import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveNumbersApi } from "../../../../../testing/api/numbers-api";
import { CATALOG } from "../../../../../testing/numbers-catalog";
import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { NumbersView } from "./numbers-view";

describe(NumbersView, () => {
  it("applies its class name", async () => {
    serveNumbersApi();

    render(
      <NumbersView
        catalog={CATALOG}
        className="numbers-view"
        path={[]}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    await screen.findByTestId("numbers-view");

    expect(screen.getByTestId("numbers-view").className).toBe("numbers-view");
  });

  it("reads the numbers at its path and lists them", async () => {
    const api = serveNumbersApi();

    render(
      <NumbersView
        catalog={CATALOG}
        path={["parity/odd"]}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findByTestId("numbers-list")).resolves.toBeDefined();
    expect(api.numbersRequests[0]?.query.path).toStrictEqual(["parity/odd"]);
  });

  it("shows why its read failed", async () => {
    serveNumbersApi().fail("Down.", "INTERNAL");

    render(
      <NumbersView
        catalog={CATALOG}
        path={[]}
        value={{ display: [], layout: "table" }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findByText("Down.")).resolves.toBeDefined();
  });
});
