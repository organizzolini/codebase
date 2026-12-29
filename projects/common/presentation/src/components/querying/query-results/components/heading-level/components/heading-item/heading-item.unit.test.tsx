import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeadingItem } from "./heading-item";

import type { ReactNode } from "react";

describe(HeadingItem, () => {
  const heading = {
    count: 7,
    filter: "color/red",
    metrics: [
      { slug: "mean", value: 7 / 3 },
      { slug: "gone", value: null },
    ],
    name: "Red",
  };

  it("applies its class name", () => {
    render(
      <HeadingItem
        className="heading-item"
        columnCount={1}
        depth={0}
        heading={heading}
        isOpen={false}
        layout="list"
        metrics={[]}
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
        columnCount={1}
        depth={0}
        heading={heading}
        isOpen={isOpen}
        layout="list"
        metrics={[{ name: "Mean", slug: "mean" }]}
        onOpenChange={onOpenChange}
        renderOpen={renderOpen}
      />
    );
    const { rerender } = render(toItem(false));

    expect(screen.getByText("Mean: 2.3333")).toBeDefined();
    expect(screen.getByText("gone: —")).toBeDefined();
    expect(renderOpen).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Red/u }));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(toItem(true));
    expect(screen.getByText("inside")).toBeDefined();
  });

  it("spans every column of a table, indented by its depth", () => {
    render(
      <table>
        <tbody>
          <HeadingItem
            columnCount={3}
            depth={2}
            heading={heading}
            isOpen={false}
            layout="table"
            metrics={[]}
            onOpenChange={vi.fn<(isOpen: boolean) => void>()}
            renderOpen={() => null}
          />
        </tbody>
      </table>,
    );

    const cell = screen.getByRole<HTMLTableCellElement>("columnheader");

    expect(screen.getByRole("button", { name: /^Red /u })).toBeDefined();
    expect(cell.colSpan).toBe(3);
    expect(cell.style.paddingInlineStart).toBe("3.5rem");
    // A scope would name every row under it, in one table body.
    expect(cell.getAttribute("scope")).toBeNull();
  });

  it.each(["list", "table"] as const)(
    "turns its caret as it opens in a %s",
    (layout) => {
      const toItem = (isOpen: boolean): ReactNode => (
        <HeadingItem
          columnCount={1}
          depth={0}
          heading={heading}
          isOpen={isOpen}
          layout={layout}
          metrics={[]}
          onOpenChange={vi.fn<(isOpen: boolean) => void>()}
          renderOpen={() => null}
        />
      );
      const { rerender } = render(toItem(false));
      const caret = screen.getByRole("button").querySelector("svg");

      expect(caret?.classList).not.toContain("rotate-90");

      rerender(toItem(true));

      expect(caret?.classList).toContain("rotate-90");
    },
  );

  it("draws a card's caret and count in like boxes on either side of its name", () => {
    render(
      <HeadingItem
        columnCount={1}
        depth={0}
        heading={{ ...heading, metrics: [] }}
        isOpen={false}
        layout="list"
        metrics={[]}
        onOpenChange={vi.fn<(isOpen: boolean) => void>()}
        renderOpen={() => null}
      />,
    );

    const [caret, name, count] = screen.getByRole("button").children;

    expect(caret?.querySelector("svg")).not.toBeNull();
    expect(name?.textContent.trim()).toBe("Red");
    expect(count?.textContent).toBe("7");
    expect(caret?.className).toBe(count?.className);
    expect(caret?.className).toContain("rounded-xl");
  });

  it("leads its name with its icon in a card, tinted by its style", () => {
    render(
      <HeadingItem
        cardStyle={{ background: "red" }}
        columnCount={1}
        depth={0}
        heading={heading}
        icon={<svg data-testid="lead" />}
        isOpen={false}
        layout="list"
        metrics={[]}
        onOpenChange={vi.fn<(isOpen: boolean) => void>()}
        renderOpen={() => null}
      />,
    );

    const lead = screen.getByTestId("lead");

    expect(lead.nextElementSibling?.textContent).toBe("Red");
    expect(
      lead.closest<HTMLElement>("[data-slot=card]")?.style.background,
    ).toBe("red");
  });

  it("opens a table's heading once by a press on its caret or its row", () => {
    const onOpenChange = vi.fn<(isOpen: boolean) => void>();

    render(
      <table>
        <tbody>
          <HeadingItem
            columnCount={1}
            depth={0}
            heading={heading}
            isOpen={false}
            layout="table"
            metrics={[]}
            onOpenChange={onOpenChange}
            renderOpen={() => null}
          />
        </tbody>
      </table>,
    );

    fireEvent.click(screen.getByRole("button"));
    expect(onOpenChange.mock.calls).toStrictEqual([[true]]);

    fireEvent.click(screen.getByText("Red"));
    expect(onOpenChange.mock.calls).toStrictEqual([[true], [true]]);
  });

  it.each(["list", "table"] as const)(
    "keeps its metrics apart in its button's name in a %s",
    (layout) => {
      render(
        <HeadingItem
          columnCount={1}
          depth={0}
          heading={heading}
          isOpen={false}
          layout={layout}
          metrics={[]}
          onOpenChange={vi.fn<(isOpen: boolean) => void>()}
          renderOpen={() => null}
        />,
      );

      expect(
        screen.getByRole("button", { name: /mean: 2\.3333 gone: —/u }),
      ).toBeDefined();
    },
  );

  it("puts a table's caret in the first column, before its name", () => {
    render(
      <table>
        <tbody>
          <HeadingItem
            columnCount={1}
            depth={1}
            heading={heading}
            isOpen={false}
            layout="table"
            metrics={[]}
            onOpenChange={vi.fn<(isOpen: boolean) => void>()}
            renderOpen={() => null}
          />
        </tbody>
      </table>,
    );

    const [first, second] = screen.getByRole("row").children;

    expect(first?.querySelector("button svg")).not.toBeNull();
    expect(second?.textContent).toContain("Red");
  });

  it.each(["list", "table"] as const)(
    "groups the digits of its count in a %s",
    (layout) => {
      render(
        <HeadingItem
          columnCount={1}
          depth={0}
          heading={{ ...heading, count: 2488 }}
          isOpen={false}
          layout={layout}
          metrics={[]}
          onOpenChange={vi.fn<(isOpen: boolean) => void>()}
          renderOpen={() => null}
        />,
      );

      expect(screen.getByRole("button", { name: /2,488/u })).toBeDefined();
    },
  );
});
