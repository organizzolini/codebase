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

  it("draws hidden skeletons with no status when not announced", () => {
    render(
      <LayoutGroupPlaceholder
        count={1}
        isAnnounced={false}
        shape="row"
      />,
    );

    expect(screen.queryByRole("status")).toBeNull();
    expect(
      screen
        .getByTestId("layout-group-placeholder")
        .querySelector("[data-slot=skeleton]")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("draws the shape it is given", () => {
    render(
      <LayoutGroupPlaceholder
        count={1}
        shape="card"
      />,
    );

    expect(
      screen
        .getByTestId("layout-group-placeholder")
        .querySelector("[data-slot=skeleton]")?.className,
    ).toContain("rounded-lg");
  });
});
