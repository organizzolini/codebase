import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SkyfieldBackdropMount } from "./skyfield-backdrop-mount";

vi.mock(import("./hooks/use-skyfield/use-skyfield"), () => ({
  useSkyfield: () => ({ sky: '<svg role="img"><circle r="1"/></svg>' }),
}));

vi.mock(import("./hooks/use-skyfield-opacity/use-skyfield-opacity"), () => ({
  useSkyfieldOpacity: () => ({ skyOpacity: 0.4 }),
}));

vi.mock(import("./hooks/use-skyfield-camera/use-skyfield-camera"), () => ({
  useSkyfieldCamera: () => ({ contentRef: { current: null } }),
}));

describe(SkyfieldBackdropMount, () => {
  it("applies its class name", () => {
    render(<SkyfieldBackdropMount className="skyfield-backdrop-mount" />);

    expect(screen.getByTestId("skyfield-backdrop-mount").className).toBe(
      "skyfield-backdrop-mount",
    );
  });

  it("draws the sky the hook builds, fixed behind the page", () => {
    render(<SkyfieldBackdropMount />);

    const backdrop = screen.getByTestId("skyfield-backdrop");

    expect(backdrop.className).toContain("fixed inset-0 -z-10");
    expect(backdrop.querySelector("circle")).not.toBeNull();
  });

  it("dims the backdrop to the sky's opacity", () => {
    render(<SkyfieldBackdropMount />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("0.4");
  });
});
