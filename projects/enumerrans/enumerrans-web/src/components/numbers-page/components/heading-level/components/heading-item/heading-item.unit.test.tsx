import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeadingItem } from "./heading-item";

import type { ReactNode } from "react";

describe(HeadingItem, () => {
  const heading = {
    count: 7,
    filter: "parity/even",
    metrics: [
      { slug: "mean", value: 7 / 3 },
      { slug: "gone", value: null },
    ],
    name: "Even",
    note: null,
  };

  it("applies its class name", () => {
    render(
      <HeadingItem
        className="heading-item"
        displays={[]}
        heading={heading}
        renderOpen={() => null}
      />,
    );

    expect(screen.getByTestId("heading-item").className).toBe("heading-item");
  });

  it("draws what it holds only once it is open", () => {
    const renderOpen = vi.fn<() => ReactNode>(() => <p>inside</p>);

    render(
      <HeadingItem
        displays={[{ name: "Mean", slug: "mean" }]}
        heading={heading}
        renderOpen={renderOpen}
      />,
    );

    expect(screen.getByText("Mean: 2.3333")).toBeDefined();
    expect(screen.getByText("gone: —")).toBeDefined();
    expect(renderOpen).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Even/u }));

    expect(screen.getByText("inside")).toBeDefined();
  });
});
