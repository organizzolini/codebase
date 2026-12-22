import { render, screen } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import { CalendarFrame } from "./calendar-frame";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded.
vi.hoisted(() => {
  vi.resetModules();
});

vi.mock(
  import("./components/skyfield-backdrop/hooks/use-skyfield/use-skyfield"),
  () => ({
    useSkyfield: () => ({ sky: '<svg role="img"><circle r="1"/></svg>' }),
  }),
);

vi.mock(
  import("./components/skyfield-backdrop/hooks/use-skyfield-opacity/use-skyfield-opacity"),
  () => ({
    useSkyfieldOpacity: () => ({ skyOpacity: 0.4 }),
  }),
);

vi.mock(
  import("./components/skyfield-backdrop/hooks/use-skyfield-camera/use-skyfield-camera"),
  () => ({
    useSkyfieldCamera: () => ({ contentRef: { current: null } }),
  }),
);

describe(CalendarFrame, () => {
  // Later test files share the registry, so drop the mocked modules.
  afterAll(() => {
    vi.resetModules();
  });

  it("applies its class name", () => {
    render(<CalendarFrame className="calendar-frame" />);

    expect(screen.getByTestId("calendar-frame").className).toBe(
      "calendar-frame",
    );
  });

  it("renders route children over the backdrop", () => {
    render(
      <CalendarFrame>
        <span>Route content</span>
      </CalendarFrame>,
    );

    expect(screen.getByText("Route content")).toBeDefined();
  });

  it("draws the sky the hook builds, fixed behind the page", () => {
    render(<CalendarFrame />);

    const backdrop = screen.getByTestId("skyfield-backdrop");

    expect(backdrop.className).toContain("fixed inset-0 -z-10");
    expect(backdrop.querySelector("circle")).not.toBeNull();
  });

  it("dims the backdrop to the sky's opacity", () => {
    render(<CalendarFrame />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("0.4");
  });
});
