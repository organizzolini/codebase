import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LevelFooter } from "./level-footer";

import type { NumbersState } from "../../numbers-page.types";

const VALUE: NumbersState = {
  display: [],
  layout: "list",
  open: { "parity/even": 1 },
};

describe(LevelFooter, () => {
  it("applies its class name", () => {
    render(
      <LevelFooter
        className="level-footer"
        layout="list"
        onChange={vi.fn<(next: NumbersState) => void>()}
        onRetry={vi.fn<() => void>()}
        path={["parity/even"]}
        title="even"
        total={60}
        value={VALUE}
      />,
    );

    expect(screen.getByTestId("level-footer").className).toBe("level-footer");
  });

  it("keeps the heading's page in the query", () => {
    const onChange = vi.fn<(next: NumbersState) => void>();

    render(
      <LevelFooter
        layout="list"
        onChange={onChange}
        onRetry={vi.fn<() => void>()}
        path={["parity/even"]}
        title="even"
        total={60}
        value={VALUE}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(onChange).toHaveBeenCalledWith(
      { ...VALUE, open: { "parity/even": 2 } },
      { resetScroll: false },
    );
  });

  it("says a level not yet read is loading", () => {
    render(
      <LevelFooter
        layout="list"
        onChange={vi.fn<(next: NumbersState) => void>()}
        onRetry={vi.fn<() => void>()}
        path={[]}
        title=""
        total={undefined}
        value={VALUE}
      />,
    );

    expect(screen.getByLabelText("Loading")).toBeDefined();
  });

  it("says why a read failed, as a row of a table", () => {
    render(
      <table>
        <tbody>
          <LevelFooter
            error={new Error("Down.")}
            layout="table"
            onChange={vi.fn<(next: NumbersState) => void>()}
            onRetry={vi.fn<() => void>()}
            path={["parity/even"]}
            title="even"
            total={undefined}
            value={VALUE}
            isGrouped
          />
        </tbody>
      </table>,
    );

    const cells = screen.getAllByRole("cell");

    // The first is the carets' column.
    expect(
      cells.map((cell) => cell.contains(screen.getByText("Down."))),
    ).toStrictEqual([false, true]);
  });

  it.each([
    ["one page", ["parity/even"], 50],
    ["the top level, which the query bar pages", [], 500],
  ])("draws nothing for %s", (_name, path, total) => {
    const { container } = render(
      <LevelFooter
        layout="list"
        onChange={vi.fn<(next: NumbersState) => void>()}
        onRetry={vi.fn<() => void>()}
        path={path}
        title="even"
        total={total}
        value={VALUE}
      />,
    );

    expect(container.childElementCount).toBe(0);
  });

  it("says when a level read holds nothing", () => {
    render(
      <LevelFooter
        layout="list"
        onChange={vi.fn<(next: NumbersState) => void>()}
        onRetry={vi.fn<() => void>()}
        path={["parity/even"]}
        title="even"
        total={0}
        value={VALUE}
      />,
    );

    expect(screen.getByTestId("level-footer").textContent).toBe("No results");
  });

  it("says when the top level's page is past the last", () => {
    render(
      <LevelFooter
        layout="list"
        onChange={vi.fn<(next: NumbersState) => void>()}
        onRetry={vi.fn<() => void>()}
        path={[]}
        title=""
        total={60}
        value={{ ...VALUE, pagination: { page: 999, size: 50 } }}
      />,
    );

    expect(screen.getByTestId("level-footer").textContent).toBe("No results");
  });
});
