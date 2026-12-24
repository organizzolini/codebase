import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarFrame } from "./calendar-frame";

vi.hoisted(() => {
  vi.resetModules();
});

vi.mock(import("../skyfield/skyfield"), () => ({
  Skyfield: ({ className }) => (
    <div
      className={className}
      data-testid="skyfield"
    />
  ),
}));

describe(CalendarFrame, () => {
  it("applies its class name", () => {
    render(<CalendarFrame className="calendar-frame" />);

    expect(screen.getByTestId("calendar-frame").className).toBe(
      "calendar-frame",
    );
  });

  it("renders route children over a sky fixed behind the page", () => {
    render(
      <CalendarFrame>
        <span>Route content</span>
      </CalendarFrame>,
    );

    expect(screen.getByText("Route content")).toBeDefined();
    expect(screen.getByTestId("skyfield").className).toContain(
      "pointer-events-none fixed inset-0 -z-10",
    );
  });
});
