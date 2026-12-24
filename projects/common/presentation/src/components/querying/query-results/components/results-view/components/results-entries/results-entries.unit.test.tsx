import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveReads, toSettings } from "../../../../query-results.fixtures";

import { ResultsEntries } from "./results-entries";

const ROWS = [{ id: "item-1", weight: 4 }];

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
});
