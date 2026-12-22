import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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
        layout="list"
        onChange={vi.fn<() => void>()}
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
        layout="list"
        onChange={vi.fn<() => void>()}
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
        layout="list"
        onChange={vi.fn<() => void>()}
        path={[]}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findByText("Down.")).resolves.toBeDefined();
  });

  it("draws a row for each number in a table", async () => {
    serveNumbersApi();

    render(
      <table>
        <tbody>
          <NumbersView
            catalog={CATALOG}
            layout="table"
            onChange={vi.fn<() => void>()}
            path={[]}
            value={{
              display: [],
              layout: "table",
              selecting: { fields: ["digit-sum"], tags: ["prime"] },
            }}
          />
        </tbody>
      </table>,
      { wrapper: RouterWrapper },
    );

    const row = await screen.findByRole("row", { name: /^2 /u });

    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toStrictEqual(["4", "Prime"]);
    expect(within(row).getByRole("rowheader").textContent).toBe("2");
  });
});
