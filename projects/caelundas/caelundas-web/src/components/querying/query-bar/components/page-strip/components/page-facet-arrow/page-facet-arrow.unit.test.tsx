import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PageFacetArrow } from "./page-facet-arrow";

describe(PageFacetArrow, () => {
  it("applies its class name", () => {
    render(
      <PageFacetArrow
        className="page-facet-arrow"
        direction="next"
      />,
    );

    expect(screen.getByTestId("page-facet-arrow").className).toContain(
      "page-facet-arrow",
    );
  });

  it.each([
    ["next", "Next page"],
    ["previous", "Previous page"],
  ] as const)("labels the %s arrow", (direction, name) => {
    render(<PageFacetArrow direction={direction} />);

    expect(screen.getByRole("button", { name })).toBeDefined();
  });

  it("steps the page when pressed", () => {
    const onStep = vi.fn<() => void>();

    render(
      <PageFacetArrow
        direction="next"
        onStep={onStep}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(onStep).toHaveBeenCalledTimes(1);
  });

  it("stays at full strength with a pointer cursor when it cannot step, aria-disabled and not disabled", () => {
    render(<PageFacetArrow direction="previous" />);

    const arrow = screen.getByRole("button", { name: "Previous page" });

    expect(arrow.getAttribute("aria-disabled")).toBe("true");
    expect(arrow.hasAttribute("disabled")).toBe(false);
    expect(arrow.className).toContain("cursor-pointer");
    expect(arrow.className).not.toContain("aria-disabled:opacity");
  });
});
