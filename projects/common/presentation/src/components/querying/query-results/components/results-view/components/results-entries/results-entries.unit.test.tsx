import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { toPathKey } from "../../../../../query-link/query-link.utilities";
import { serveReads, toSettings } from "../../../../query-results.fixtures";

import { ResultsEntries } from "./results-entries";

import type { Item } from "../../../../query-results.fixtures";
import type { QueryResultsDetail } from "../../../../query-results.types";
import type { ReactElement } from "react";

const ROWS = [{ id: "item-1", weight: 4 }];

const DETAIL: QueryResultsDetail<Item> = {
  nameOf: (item) => item.id,
  render: (item) => `About ${item.id}`,
};

/** Rows that open, in a table's body. */
function OpeningRows({ rows }: Readonly<{ rows: Item[] }>): ReactElement {
  return (
    <table>
      <tbody>
        <ResultsEntries
          path={[]}
          rows={rows}
          settings={toSettings(serveReads(), {
            detail: DETAIL,
            layout: "table",
          })}
        />
      </tbody>
    </table>
  );
}

/** Opens or closes the row of an item. */
function press(id: string): void {
  fireEvent.click(screen.getByRole("button", { name: `Details of ${id}` }));
}

describe(ResultsEntries, () => {
  it("applies its class name", () => {
    render(
      <ResultsEntries
        className="results-entries"
        path={[]}
        rows={ROWS}
        settings={toSettings(serveReads())}
      />,
    );

    expect(screen.getByTestId("results-entries").className).toBe(
      "results-entries",
    );
  });

  it("draws the application's cells in a table's row, none for carets at the top", () => {
    render(
      <table>
        <tbody>
          <ResultsEntries
            path={[]}
            rows={ROWS}
            settings={toSettings(serveReads(), { layout: "table" })}
          />
        </tbody>
      </table>,
    );

    const row = screen.getByRole("row");

    expect(row.children).toHaveLength(2);
    expect(within(row).getByRole("rowheader").textContent).toBe("item-1");
    expect(row.style.getPropertyValue("--query-indent")).toBe("0.5rem");
  });

  it("lays cards out at least as wide as asked, else twelve rems", () => {
    const { rerender } = render(
      <ResultsEntries
        path={[]}
        rows={ROWS}
        settings={toSettings(serveReads())}
      />,
    );
    const list = screen.getByRole("list");

    expect(list.style.getPropertyValue("--query-card-width")).toBe("12rem");
    expect(list.className).toContain("var(--query-card-width)");

    rerender(
      <ResultsEntries
        path={[]}
        rows={ROWS}
        settings={toSettings(serveReads(), { cardMinimumWidth: "30rem" })}
      />,
    );

    expect(
      screen.getByRole("list").style.getPropertyValue("--query-card-width"),
    ).toBe("30rem");
  });

  it("opens several rows at once, each kept with its item in another order", () => {
    const first = { id: "item-1", weight: 0 };
    const second = { id: "item-2", weight: 1 };
    const third = { id: "item-3", weight: 2 };
    const { rerender } = render(<OpeningRows rows={[first, second, third]} />);
    press("item-1");
    press("item-2");

    rerender(<OpeningRows rows={[third, second, first]} />);

    expect(
      screen.getAllByRole("row").map((row) => row.textContent),
    ).toStrictEqual([
      "item-32",
      "item-21",
      "About item-2",
      "item-10",
      "About item-1",
    ]);
  });

  it("draws no caret on a card", () => {
    render(
      <ResultsEntries
        path={[]}
        rows={ROWS}
        settings={toSettings(serveReads(), { detail: DETAIL })}
      />,
    );

    expect(screen.getByRole("listitem").textContent).toBe("item-1");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps the width of a grid's card under its path", () => {
    const settings = toSettings(serveReads(), { layout: "grid" });
    settings.results.widths.set(toPathKey(["heavy", "item-1"]), 2);
    const { rerender } = render(
      <ResultsEntries
        path={["heavy"]}
        rows={ROWS}
        settings={settings}
      />,
    );

    expect(screen.getByRole("listitem").dataset["width"]).toBe("2");

    rerender(
      <ResultsEntries
        path={["light"]}
        rows={ROWS}
        settings={settings}
      />,
    );

    expect(screen.getByRole("listitem").dataset["width"]).toBeUndefined();
  });
});
