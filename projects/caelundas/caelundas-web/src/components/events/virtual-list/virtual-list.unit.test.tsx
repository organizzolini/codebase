import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { VirtualList } from "./virtual-list";

const ROWS = Array.from(
  { length: 10_000 },
  (_, index) => `Row ${String(index)}`,
);
const ROW_HEIGHT = 40;

const getRowHeight = (): number => ROW_HEIGHT;
const getRowKey = (row: string): string => row;
const renderRow = (row: string): React.ReactNode => <p>{row}</p>;

describe(VirtualList, () => {
  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "clientHeight");
  });

  it("applies its class name", () => {
    render(
      <VirtualList
        className="virtual-list"
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label="Rows"
        renderRow={renderRow}
        rows={ROWS}
      />,
    );

    expect(screen.getByTestId("virtual-list").className).toBe("virtual-list");
  });

  it("draws only the top of a long list it cannot measure", () => {
    render(
      <VirtualList
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label="Rows"
        renderRow={renderRow}
        rows={ROWS}
      />,
    );

    const rows = screen.getAllByText(/^Row \d+$/u);

    expect(rows[0]?.textContent).toBe("Row 0");
    expect(rows.length).toBeLessThan(40);
  });

  it("draws the rows its measured height shows, plus a few", () => {
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 5 * ROW_HEIGHT,
    });

    render(
      <VirtualList
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label="Rows"
        renderRow={renderRow}
        rows={ROWS}
      />,
    );

    expect(screen.getAllByText(/^Row \d+$/u)).toHaveLength(11);
  });

  it("calls back once when a scroll brings the last row into view", () => {
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 5 * ROW_HEIGHT,
    });

    const onReachEnd = vi.fn<() => void>();
    const rows = ROWS.slice(0, 10);

    render(
      <VirtualList
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label="Rows"
        onReachEnd={onReachEnd}
        renderRow={renderRow}
        rows={rows}
      />,
    );

    const region = screen.getByRole("region", { name: "Rows" });

    fireEvent.scroll(region, { target: { scrollTop: 0 } });

    expect(onReachEnd).not.toHaveBeenCalled();

    fireEvent.scroll(region, { target: { scrollTop: 5 * ROW_HEIGHT } });
    fireEvent.scroll(region, { target: { scrollTop: 5 * ROW_HEIGHT + 1 } });

    expect(onReachEnd).toHaveBeenCalledTimes(1);
  });

  it("scrolls the window on without a callback to answer", () => {
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 5 * ROW_HEIGHT,
    });

    render(
      <VirtualList
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label="Rows"
        renderRow={renderRow}
        rows={ROWS.slice(0, 10)}
      />,
    );

    fireEvent.scroll(screen.getByRole("region", { name: "Rows" }), {
      target: { scrollTop: 5 * ROW_HEIGHT },
    });

    expect(screen.getByText("Row 9")).toBeDefined();
  });
});
