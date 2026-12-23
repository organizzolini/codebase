import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createBareSky } from "../../../testing/calendar/calendar-api/calendar-sky";

import { CalendarFrame } from "./calendar-frame";

vi.hoisted(() => {
  vi.resetModules();
});

const camera = vi.hoisted(() =>
  vi.fn<(properties: unknown) => Record<string, never>>(() => ({})),
);

const drawn = {
  bodies: [],
  input: { height: 600, width: 800 },
  sky: createBareSky(0),
};

vi.mock(
  import("./components/skyfield-backdrop/hooks/use-skyfield/use-skyfield"),
  () => ({
    useSkyfield: () => ({ sky: drawn }),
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
    useSkyfieldCamera: camera,
  }),
);

describe(CalendarFrame, () => {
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

  it("hands the camera the sky the hook builds, fixed behind the page", () => {
    render(<CalendarFrame />);

    const backdrop = screen.getByTestId("skyfield-backdrop");

    expect(backdrop.className).toContain("fixed inset-0 -z-10");
    expect(camera).toHaveBeenCalledWith({ sky: drawn });
  });

  it("dims the backdrop to the sky's opacity", () => {
    render(<CalendarFrame />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("0.4");
  });
});
