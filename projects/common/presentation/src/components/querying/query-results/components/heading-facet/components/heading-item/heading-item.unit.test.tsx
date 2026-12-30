import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../query-bar/query-bar.constants";

import { HeadingItem } from "./heading-item";

import type { QueryHeading } from "../../../../query-results.types";
import type { HeadingItemProperties } from "./heading-item";
import type { ReactNode } from "react";

const ATTRIBUTES = [
  { ...BARE_ATTRIBUTE, name: "Span", slug: "span", valueType: "PERIOD" },
  { ...BARE_ATTRIBUTE, name: "Label", slug: "label", valueType: "TEXT" },
] as const;

/** Draws a closed heading in a layout, and gives its container. */
function renderItem(
  heading: QueryHeading,
  layout: "list" | "table",
  given: Partial<HeadingItemProperties> = {},
): HTMLElement {
  const item = (
    <HeadingItem
      attributes={ATTRIBUTES}
      columnCount={1}
      depth={1}
      heading={heading}
      isOpen={false}
      layout={layout}
      metrics={[]}
      onOpenChange={vi.fn<(isOpen: boolean) => void>()}
      renderOpen={() => null}
      {...given}
    />
  );
  const { container } = render(
    layout === "table" ? (
      <table>
        <tbody>{item}</tbody>
      </table>
    ) : (
      item
    ),
  );

  return container;
}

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

  describe.each(["list", "table"] as const)(
    "its properties in a %s",
    (layout) => {
      const properties = [
        { slug: "span", values: ["3", "9"] },
        { slug: "label", values: [] },
      ];

      it("says those it has by name, and nothing of one with no value", () => {
        renderItem({ ...heading, properties }, layout);

        expect(
          screen.getByRole("button", {
            name: /^Red (?:7 )?Span: 3 to 9 mean: 2\.3333 /u,
          }),
        ).toBeDefined();
        expect(screen.queryByText(/Label/u)).toBeNull();
      });

      it.each([
        ["null", null],
        ["empty", []],
        ["without values", [{ slug: "label", values: [] }]],
      ])("draws nothing more when they are %s", (_what, none) => {
        const bare = renderItem(heading, layout).innerHTML;

        // The ids React makes are the only difference between two drawings.
        expect(
          renderItem(
            { ...heading, properties: none },
            layout,
          ).innerHTML.replaceAll(/_r_\w+_/gu, ""),
        ).toBe(bare.replaceAll(/_r_\w+_/gu, ""));
      });

      it("leaves its name to the application's own drawing", () => {
        const renderName = vi.fn<() => ReactNode>(() => <b>Own name</b>);

        renderItem(heading, layout, { renderName });

        expect(
          screen.getByRole("button", { name: /^Own name /u }),
        ).toBeDefined();
        expect(screen.queryByText(heading.name)).toBeNull();
        expect(renderName).toHaveBeenCalledWith(heading, 1);
      });

      it("leaves them to the application's own drawing", () => {
        const renderProperties = vi.fn<() => ReactNode>(() => <span>own</span>);
        const given = { ...heading, properties };

        renderItem(given, layout, { renderProperties });

        expect(
          screen.getByRole("button", { name: /\bown mean: /u }),
        ).toBeDefined();
        expect(screen.queryByText(/Span/u)).toBeNull();
        expect(renderProperties).toHaveBeenCalledWith(given, 1);
      });
    },
  );
});
