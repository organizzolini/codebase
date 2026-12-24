import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSkyfieldOptions } from "../../../testing/browser/skyfield-scene";
import { createBareSky } from "../../../testing/calendar/calendar-api/calendar-sky";

import { Skyfield } from "./skyfield";

vi.hoisted(() => {
  vi.resetModules();
});

const camera = vi.hoisted(() =>
  vi.fn<(properties: unknown) => Record<string, never>>(() => ({})),
);

const options = createSkyfieldOptions();

const drawn = {
  bodies: [],
  interactive: false,
  sky: createBareSky(0),
};

vi.mock(import("./hooks/use-skyfield/use-skyfield"), () => ({
  useSkyfield: () => ({ options, sky: drawn }),
}));

vi.mock(import("./hooks/use-skyfield-opacity/use-skyfield-opacity"), () => ({
  useSkyfieldOpacity: () => ({ skyOpacity: 0.4 }),
}));

vi.mock(import("./hooks/use-skyfield-camera/use-skyfield-camera"), () => ({
  useSkyfieldCamera: camera,
}));

describe(Skyfield, () => {
  it("applies its class name", () => {
    render(<Skyfield className="skyfield" />);

    expect(screen.getByTestId("skyfield").className).toBe("skyfield");
  });

  it("hands the camera the loaded sky and the link's options", () => {
    render(<Skyfield />);

    expect(camera).toHaveBeenCalledWith({ options, sky: drawn });
  });

  it("is drawn at the link's opacity, out of reach of assistive technology", () => {
    render(<Skyfield />);

    const sky = screen.getByTestId("skyfield");

    expect(sky.style.opacity).toBe("0.4");
    expect(sky.getAttribute("aria-hidden")).toBe("true");
  });
});
