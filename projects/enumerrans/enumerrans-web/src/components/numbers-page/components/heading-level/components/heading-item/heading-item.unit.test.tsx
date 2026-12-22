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
        depth={0}
        displays={[]}
        heading={heading}
        isOpen={false}
        layout="list"
        onOpenChange={vi.fn<(isOpen: boolean) => void>()}
        renderOpen={() => null}
      />,
    );

    expect(screen.getByTestId("heading-item").className).toBe("heading-item");
  });

  it("draws what it holds only while it is open, and asks to open", () => {
    const renderOpen = vi.fn<() => ReactNode>(() => <p>inside</p>);
    const onOpenChange = vi.fn<(isOpen: boolean) => void>();
    const toItem = (isOpen: boolean): ReactNode => (
      <HeadingItem
        depth={0}
        displays={[{ name: "Mean", slug: "mean" }]}
        heading={heading}
        isOpen={isOpen}
        layout="list"
        onOpenChange={onOpenChange}
        renderOpen={renderOpen}
      />
    );
    const { rerender } = render(toItem(false));

    expect(screen.getByText("Mean: 2.3333")).toBeDefined();
    expect(screen.getByText("gone: —")).toBeDefined();
    expect(renderOpen).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Even/u }));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(toItem(true));
    expect(screen.getByText("inside")).toBeDefined();
  });

  it("spans every column of a table, indented by its depth", () => {
    render(
      <table>
        <tbody>
          <HeadingItem
            depth={2}
            displays={[]}
            heading={heading}
            isOpen={false}
            layout="table"
            onOpenChange={vi.fn<(isOpen: boolean) => void>()}
            renderOpen={() => null}
            selecting={{ fields: ["digit-sum"], tags: ["prime"] }}
          />
        </tbody>
      </table>,
    );

    const cell = screen.getByRole("button", { name: /^Even /u }).closest("th");

    expect(cell?.colSpan).toBe(3);
    expect(cell?.style.paddingInlineStart).toBe("3.5rem");
    // A scope would name every row under it, in one table body.
    expect(cell?.getAttribute("scope")).toBeNull();
  });

  it.each(["list", "table"] as const)(
    "groups the digits of its count in a %s",
    (layout) => {
      render(
        <HeadingItem
          depth={0}
          displays={[]}
          heading={{ ...heading, count: 2488 }}
          isOpen={false}
          layout={layout}
          onOpenChange={vi.fn<(isOpen: boolean) => void>()}
          renderOpen={() => null}
        />,
      );

      expect(screen.getByRole("button").textContent).toContain("2,488");
    },
  );
});
