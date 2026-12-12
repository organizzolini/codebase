import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QueryMenuTree } from "./query-menu-tree";

import type { QueryMenuTreeProperties } from "./query-menu-tree";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "Mars", value: "mars" },
      { label: "Jupiter", value: "jupiter" },
    ],
    label: "Planet",
    value: "planet",
  },
  { label: "Moon", value: "moon" },
];

type Properties = Partial<Omit<QueryMenuTreeProperties, "onValueChange">> & {
  onChange?: (value: string[]) => void;
};

function Harness(properties: Readonly<Properties>): ReactNode {
  const { onChange, ...rest } = properties;
  const [value, setValue] = useState<string[]>([]);

  return (
    <QueryMenuTree
      items={ITEMS}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      value={value}
      {...rest}
    />
  );
}

function names(): (null | string)[] {
  return screen
    .queryAllByRole("treeitem")
    .map((row) => within(row).getByTestId("query-option-name").textContent);
}

function press(key: string): void {
  fireEvent.keyDown(screen.getByRole("textbox"), { key });
}

describe(QueryMenuTree, () => {
  it("applies its class name", () => {
    render(
      <QueryMenuTree
        className="query-menu-tree"
        items={ITEMS}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
      />,
    );

    expect(screen.getByTestId("query-menu-tree").className).toBe(
      "query-menu-tree",
    );
  });

  it("lists the top rows with their branches closed", () => {
    render(<Harness />);

    expect(names()).toStrictEqual(["Planet", "Moon"]);
  });

  it("opens a branch from its caret and closes it again", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Expand Planet" }));

    expect(names()).toStrictEqual(["Planet", "Mars", "Jupiter", "Moon"]);

    fireEvent.click(screen.getByRole("button", { name: "Collapse Planet" }));

    expect(names()).toStrictEqual(["Planet", "Moon"]);
  });

  it("opens the branches it is told to at first", () => {
    render(<Harness defaultExpanded={["planet"]} />);

    expect(names()).toStrictEqual(["Planet", "Mars", "Jupiter", "Moon"]);
  });

  it("picks a leaf on a press and clears it on the next", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByText("Moon"));
    fireEvent.click(screen.getByText("Moon"));

    expect(onChange.mock.calls).toStrictEqual([[["moon"]], [[]]]);
  });

  it("only opens a parent when it is pressed, never picks it", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByText("Planet"));

    expect(names()).toStrictEqual(["Planet", "Mars", "Jupiter", "Moon"]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("replaces the pick in a list of one", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(
      <Harness
        multiple={false}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByText("Moon"));

    expect(onChange).toHaveBeenCalledWith(["moon"]);
    expect(
      screen
        .getByRole("treeitem", { name: /Moon/ })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });

  it("lets a parent's own box pick that tag alone", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(
      <Harness
        onChange={onChange}
        selectable={() => true}
        parentBoxes
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Planet" }));

    expect(onChange).toHaveBeenCalledWith(["planet"]);
    expect(names()).toStrictEqual(["Planet", "Moon"]);
  });

  it("filters to every match flat, folders left out, as the search is typed", () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "ar" } });

    expect(names()).toStrictEqual(["Mars"]);
  });

  it("says when nothing matches", () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "zzz" } });

    expect(screen.getByText("No results")).toBeDefined();
  });

  it("walks the rows with Down and Up and picks with Enter", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(<Harness onChange={onChange} />);
    press("ArrowDown");
    press("ArrowDown");
    press("ArrowUp");
    press("ArrowDown");
    press("Enter");

    expect(onChange).toHaveBeenCalledWith(["moon"]);
  });

  it("opens the highlighted parent with Right and closes it with Left", () => {
    render(<Harness />);
    press("ArrowDown");
    press("ArrowRight");

    expect(names()).toStrictEqual(["Planet", "Mars", "Jupiter", "Moon"]);

    press("ArrowLeft");

    expect(names()).toStrictEqual(["Planet", "Moon"]);
  });

  it("moves Left from a leaf to the parent above and closes it", () => {
    render(<Harness defaultExpanded={["planet"]} />);
    press("ArrowDown");
    press("ArrowDown");
    press("ArrowLeft");

    expect(names()).toStrictEqual(["Planet", "Moon"]);
    expect(
      screen.getByRole("treeitem", { name: /Planet/ }).dataset["highlighted"],
    ).toBe("true");
  });

  it("highlights the first match as the search is typed, so Enter picks it", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(<Harness onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "mo" } });

    expect(
      screen.getByRole("treeitem", { name: /Moon/ }).dataset["highlighted"],
    ).toBe("true");

    press("Enter");

    expect(onChange).toHaveBeenCalledWith(["moon"]);
  });

  it("moves the highlight to the new first match when the search changes again", () => {
    const onChange = vi.fn<(value: string[]) => void>();

    render(<Harness onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "m" } });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "ju" } });
    press("Enter");

    expect(onChange).toHaveBeenCalledWith(["jupiter"]);
  });

  describe("scrolling", () => {
    const scrollIntoView = vi.fn<(options: ScrollIntoViewOptions) => void>();

    beforeEach(() => {
      scrollIntoView.mockClear();
      Object.defineProperty(Element.prototype, "scrollIntoView", {
        configurable: true,
        value: scrollIntoView,
        writable: true,
      });
    });

    afterEach(() => {
      Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    });

    it("scrolls the highlighted row into view, nearest, as the keys walk down", () => {
      render(<Harness defaultExpanded={["planet"]} />);
      press("ArrowDown");
      press("ArrowDown");
      press("ArrowDown");

      const row = screen.getByRole("treeitem", { name: /Jupiter/ });

      expect(row.dataset["highlighted"]).toBe("true");
      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: "nearest" });
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(row);
    });

    it("scrolls to the first match when the search changes", () => {
      render(<Harness defaultExpanded={["planet"]} />);
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: "jup" },
      });

      expect(scrollIntoView.mock.contexts.at(-1)).toBe(
        screen.getByRole("treeitem", { name: /Jupiter/ }),
      );
    });
  });

  it("keeps Left and Right for the text while searching", () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "m" } });
    press("ArrowDown");
    press("ArrowLeft");
    press("ArrowRight");

    expect(names()).toStrictEqual(["Mars", "Moon"]);
  });

  it("offers each branch's ellipsis given a verb", () => {
    render(<Harness verb="Group" />);

    expect(
      screen.getByRole("button", { name: "Group by tags beneath Planet" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Group by tags beneath Moon" }),
    ).toBeNull();
  });

  describe("inputs", () => {
    it("draws a row's input in place of its box and never picks it", () => {
      const onChange = vi.fn<(value: string[]) => void>();

      render(
        <Harness
          inputs={{
            moon: {
              kind: "slider",
              maximum: 1,
              minimum: 0,
              onValueChange: vi.fn<(value: number) => void>(),
              step: 0.05,
              value: 0.5,
            },
          }}
          onChange={onChange}
        />,
      );
      const row = screen.getByRole("treeitem", { name: /Moon/ });

      expect(within(row).getByRole("slider", { hidden: true })).toBeDefined();
      expect(within(row).queryByTestId("query-option-control")).toBeNull();

      fireEvent.click(row);

      expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps its other rows as boxes", () => {
      render(
        <Harness
          defaultExpanded={["planet"]}
          inputs={{
            moon: {
              kind: "color",
              onValueChange: vi.fn<(value: string) => void>(),
              value: "#ffffff",
            },
          }}
        />,
      );

      expect(
        within(screen.getByRole("treeitem", { name: /Mars/ })).getByTestId(
          "query-option-control",
        ),
      ).toBeDefined();
    });
  });
});
