import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DateRow } from "./date-row";

const navigation = {
  isToday: true,
  next: vi.fn<() => void>(),
  prev: vi.fn<() => void>(),
  title: "March 2026",
  today: vi.fn<() => void>(),
};

describe(DateRow, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name and has no Today while today is shown", () => {
    render(
      <DateRow
        className="date-row"
        date={{ navigation }}
      />,
    );

    expect(screen.getByTestId("date-row").className).toBe("date-row");
    expect(screen.queryByRole("button", { name: "Today" })).toBeNull();

    // With no picker the title does nothing.
    fireEvent.click(screen.getByRole("button", { name: "March 2026" }));

    expect(screen.queryByTestId("date-facet")).toBeNull();
  });

  it("shuts the picker on a pick, keeping the focus", () => {
    const onApply = vi.fn<() => void>();
    render(
      <DateRow
        date={{
          navigation,
          picker: {
            onApply,
            range: { from: "2026-03-01", to: "2026-03-31" },
            smallest: "month",
            timeZone: "UTC",
          },
        }}
      />,
    );
    const title = screen.getByRole("button", { name: "March 2026" });
    fireEvent.click(title);
    fireEvent.click(screen.getByRole("button", { name: /^Apr/u }));

    expect(onApply).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("date-facet")).toBeNull();
    expect(document.activeElement).toBe(title);
  });
});
