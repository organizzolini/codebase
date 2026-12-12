import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TimeLabel } from "./time-label";

import type { DayOpener } from "../../layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { TimeLabelProperties } from "./time-label";

function renderLabel(properties: Partial<TimeLabelProperties> = {}): void {
  render(
    <TimeLabel
      day="2026-03-12"
      label="Open the week"
      level="week"
      {...properties}
    >
      12
    </TimeLabel>,
  );
}

describe(TimeLabel, () => {
  it("applies its class name", () => {
    render(
      <TimeLabel
        className="time-label"
        day="2026-03-12"
        label="Open the week"
        level="week"
      />,
    );

    expect(screen.getByTestId("time-label").className).toBe("time-label");
  });

  it("styles its heading with no underline", () => {
    renderLabel({ opener: () => {} });

    const { className } = screen.getByTestId("time-label-heading");

    expect(className).toContain("no-underline");
    expect(className).not.toContain("hover:underline");
  });

  it("puts the classes of its label on the heading, so their box is the hit area", () => {
    renderLabel({ labelClassName: "-mx-2 px-2", opener: () => {} });

    expect(screen.getByTestId("time-label-heading").className).toContain(
      "-mx-2 px-2",
    );
    expect(screen.getByTestId("time-label").className).not.toContain("px-2");
  });

  it("opens when clicked, without the click reaching what it sits in", () => {
    const opener = vi.fn<DayOpener>();
    const onOuter = vi.fn<() => void>();

    render(
      <div
        onClick={onOuter}
        role="presentation"
      >
        <TimeLabel
          day="2026-03-12"
          label="Open the week"
          level="week"
          opener={opener}
        >
          25
        </TimeLabel>
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open the week" }));

    expect(opener).toHaveBeenCalledExactlyOnceWith("day", "2026-03-12");
    expect(onOuter).not.toHaveBeenCalled();
  });

  it("is a focusable menu trigger, opening nothing, when it has nothing to open", () => {
    renderLabel();

    expect(screen.getByTestId("time-label-heading").tabIndex).toBe(0);
    expect(
      screen.getByRole("button", { name: "Open the week" }).matches("span"),
    ).toBe(true);
  });

  it("offers the other levels on a right click, leaving out the current one", async () => {
    const opener = vi.fn<DayOpener>();

    renderLabel({ opener });
    fireEvent.contextMenu(screen.getByTestId("time-label-heading"));

    await screen.findByRole("menuitem", { name: "Open month" });

    expect(screen.queryByRole("menuitem", { name: /Open week/u })).toBeNull();

    fireEvent.click(screen.getByRole("menuitem", { name: "Open month" }));

    expect(opener).toHaveBeenCalledExactlyOnceWith("month", "2026-03-12");
  });

  it("renders as text offering only its menu on a level nothing opens by a click", async () => {
    renderLabel({ level: "hour", opener: vi.fn<DayOpener>() });

    expect(
      screen.getByRole("button", { name: "Open the week" }).matches("span"),
    ).toBe(true);

    fireEvent.contextMenu(screen.getByTestId("time-label-heading"));

    await expect(screen.findAllByRole("menuitem")).resolves.toHaveLength(3);
  });
});
