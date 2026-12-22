import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutGroupPlaceholder } from "./layout-group-placeholder";

describe(LayoutGroupPlaceholder, () => {
  it("applies its class name", () => {
    render(
      <LayoutGroupPlaceholder
        className="layout-group-placeholder"
        count={1}
        shape="row"
      />,
    );

    expect(screen.getByTestId("layout-group-placeholder").className).toBe(
      "layout-group-placeholder",
    );
  });

  it("draws one skeleton for each count, hidden from screen readers", () => {
    render(
      <LayoutGroupPlaceholder
        count={3}
        shape="row"
      />,
    );

    const skeletons = screen
      .getByTestId("layout-group-placeholder")
      .querySelectorAll("[data-slot=skeleton]");

    expect(skeletons).toHaveLength(3);

    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("announces itself as one status labelled Loading", () => {
    render(
      <LayoutGroupPlaceholder
        count={2}
        shape="pill"
      />,
    );

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status", { name: "Loading" })).toBe(
      screen.getByTestId("layout-group-placeholder"),
    );
  });

  it.each([
    ["card", ["h-12", "rounded-md"]],
    ["event", ["h-6.5", "w-full", "rounded-md"]],
    ["event-row", ["h-[2.625rem]", "w-full"]],
    ["group", ["h-6", "w-full", "rounded-md"]],
    ["pill", ["h-6", "w-28", "rounded-md"]],
    ["row", ["h-[2.1875rem]", "w-full"]],
  ] as const)("sizes a %s as the child it stands for", (shape, classes) => {
    render(
      <LayoutGroupPlaceholder
        count={1}
        shape={shape}
      />,
    );
    const skeleton = screen
      .getByTestId("layout-group-placeholder")
      .querySelector("[data-slot=skeleton]");

    expect([...(skeleton?.classList ?? [])]).toStrictEqual(
      expect.arrayContaining([...classes]),
    );
  });
});
