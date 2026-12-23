import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { serveNumbersApi } from "../../../../../testing/api/numbers-api";
import { CATALOG } from "../../../../../testing/numbers-catalog";
import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { NumbersView } from "./numbers-view";

import type { NumbersState } from "../../numbers-page.types";
import type { ReactNode } from "react";

/** A heading's numbers over a query it keeps, as the page keeps it. */
function Paged(properties: Readonly<{ layout: "list" | "table" }>): ReactNode {
  const { layout } = properties;
  const [value, setValue] = useState<NumbersState>({ display: [], layout });
  const view = (
    <NumbersView
      catalog={CATALOG}
      layout={layout}
      onChange={setValue}
      path={["parity/odd"]}
      title="odd"
      value={value}
    />
  );

  return layout === "list" ? (
    view
  ) : (
    <table>
      <tbody>{view}</tbody>
    </table>
  );
}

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

    await expect(screen.findByTestId("numbers-entries")).resolves.toBeDefined();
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

  it.each(["list", "table"] as const)(
    "keeps a heading's rows and focused pager in a %s until its next page arrives",
    async (layout) => {
      const api = serveNumbersApi();
      api.totals.numbers = 60;
      render(<Paged layout={layout} />, { wrapper: RouterWrapper });
      const next = await screen.findByRole("button", { name: "Next page" });
      const release = api.hold();

      next.focus();
      fireEvent.click(next);

      // The pager shows the page asked for, over the rows of the last.
      expect(
        screen.getByRole("button", { name: "odd 51 to 60 of 60" }),
      ).toBeDefined();
      expect(
        screen.getByRole("link", { name: "2" }).closest("[aria-busy='true']")
          ?.className,
      ).toContain("opacity-50");
      expect(document.activeElement).toBe(next);
      expect(screen.queryByLabelText("Loading")).toBeNull();

      release();

      const arrived = await screen.findByRole("link", { name: "102" });

      expect(arrived.closest("[aria-busy='true']")).toBeNull();
      expect(screen.queryByRole("link", { name: "2" })).toBeNull();
    },
  );

  it("keeps the top level's rows until its next page arrives", async () => {
    const api = serveNumbersApi();
    const view = (page: number): ReactNode => (
      <NumbersView
        catalog={CATALOG}
        layout="list"
        onChange={vi.fn<() => void>()}
        path={[]}
        value={{
          display: [],
          layout: "list",
          pagination: { page, size: 50 },
        }}
      />
    );
    const { rerender } = render(view(1), { wrapper: RouterWrapper });
    await screen.findByRole("link", { name: "2" });
    const release = api.hold();

    rerender(view(2));

    expect(screen.getByRole("link", { name: "2" })).toBeDefined();

    release();

    await expect(
      screen.findByRole("link", { name: "102" }),
    ).resolves.toBeDefined();
  });

  it("offers to try a failed page again, keeping its pager", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 60;
    render(<Paged layout="list" />, { wrapper: RouterWrapper });
    const next = await screen.findByRole("button", { name: "Next page" });
    api.fail("Down.", "INTERNAL");

    fireEvent.click(next);
    await screen.findByText("Down.");

    expect(screen.queryByRole("link", { name: "2" })).toBeNull();
    expect(screen.getByRole("group", { name: "odd pager" })).toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(
      screen.findByRole("link", { name: "102" }),
    ).resolves.toBeDefined();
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
