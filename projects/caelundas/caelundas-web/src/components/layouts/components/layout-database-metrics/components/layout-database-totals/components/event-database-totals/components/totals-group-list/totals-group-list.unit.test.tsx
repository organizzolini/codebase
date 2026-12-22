import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { getMetric } from "../../../../../../../../../../../testing/metrics/metric-catalog";

import { TotalsGroupList } from "./totals-group-list";
import { TOTALS_GRID_CLASS_NAME } from "./totals-group-list.constants";

import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TotalsGroupListProperties } from "./totals-group-list";

function createGroup(
  id: string,
  value: number,
  children?: readonly MetricGroup[],
): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    isPreview: false,
    key: id,
    label: id.toUpperCase(),
    level: 0,
    path: null,
    rank: id,
    values: [
      { metric: "events", previous: value - 1, value },
      { metric: "unique-names", previous: null, value },
    ],
  };
}

function createProperties(
  overrides: Partial<TotalsGroupListProperties> = {},
): TotalsGroupListProperties {
  return {
    ancestors: [],
    compare: false,
    expanded: new Set<string>(),
    groups: [createGroup("a", 6), createGroup("b", 4)],
    metric: getMetric("events"),
    onToggle: vi.fn<(id: string) => void>(),
    whole: 10,
    ...overrides,
  };
}

describe(TotalsGroupList, () => {
  it("applies its class name", () => {
    render(
      <TotalsGroupList
        {...createProperties()}
        className="totals-group-list"
      />,
    );

    expect(screen.getByTestId("totals-group-list").className).toBe(
      "totals-group-list",
    );
  });

  it("keeps its class name off the nested lists", () => {
    const parent = createGroup("a", 6, [createGroup("a1", 4)]);

    render(
      <TotalsGroupList
        {...createProperties({
          expanded: new Set(["a"]),
          groups: [parent],
        })}
        className="outer"
      />,
    );

    const lists = screen.getAllByTestId("totals-group-list");

    expect(lists).toHaveLength(2);
    expect(lists[0]?.className).toBe("outer");
    expect(lists[1]?.className).not.toContain("outer");
  });

  it("lists a card for each group", () => {
    render(<TotalsGroupList {...createProperties()} />);

    expect(screen.getAllByTestId("totals-subtotal")).toHaveLength(2);
  });

  it("is nothing for no groups", () => {
    render(<TotalsGroupList {...createProperties({ groups: [] })} />);

    expect(screen.queryByTestId("totals-group-list")).toBeNull();
  });

  it("nests an open group's subgroups in its card", () => {
    const parent = createGroup("a", 6, [createGroup("a1", 4)]);

    render(
      <TotalsGroupList
        {...createProperties({
          expanded: new Set(["a"]),
          groups: [parent],
          whole: 6,
        })}
      />,
    );

    expect(screen.getAllByTestId("totals-group-list")).toHaveLength(2);
    expect(screen.getAllByTestId("totals-subtotal")).toHaveLength(2);
    expect(screen.getByText("A1")).toBeDefined();
  });

  it("opens deeper than one level", () => {
    const deep = createGroup("a", 6, [
      createGroup("a1", 4, [createGroup("a1x", 2)]),
    ]);

    render(
      <TotalsGroupList
        {...createProperties({
          expanded: new Set(["a", "a1"]),
          groups: [deep],
        })}
      />,
    );

    expect(screen.getByText("A1X")).toBeDefined();
    expect(screen.getAllByTestId("totals-subtotal")).toHaveLength(3);
  });

  it("keeps a group closed that is not open, and one with no subgroups", () => {
    render(
      <TotalsGroupList
        {...createProperties({
          expanded: new Set(["b"]),
          groups: [
            createGroup("a", 6, [createGroup("a1", 4)]),
            createGroup("b", 4),
          ],
        })}
      />,
    );

    expect(screen.queryByText("A1")).toBeNull();
    expect(screen.getAllByTestId("totals-subtotal")).toHaveLength(2);
  });

  it("reports a click on a group that has subgroups", () => {
    const onToggle = vi.fn<(id: string) => void>();

    render(
      <TotalsGroupList
        {...createProperties({
          groups: [createGroup("a", 6, [createGroup("a1", 4)])],
          onToggle,
        })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /A/ }));

    expect(onToggle).toHaveBeenCalledWith("a");
  });

  it("colors a group by its key", () => {
    render(
      <TotalsGroupList
        {...createProperties({
          groupColors: new Map([["a", "rgb(0, 128, 0)"]]),
        })}
      />,
    );

    expect(screen.getAllByTestId("totals-swatch")[0]?.style.background).toBe(
      "rgb(0, 128, 0)",
    );
  });

  it("lists every group, with no more card, sum or rail beside a nested card", () => {
    const groups = Array.from({ length: 9 }, (_, index) =>
      createGroup(`g${String(index)}`, 1, [
        createGroup(`c${String(index)}`, 1),
      ]),
    );

    const { container } = render(
      <TotalsGroupList
        {...createProperties({ expanded: new Set(["g0"]), groups })}
      />,
    );

    expect(screen.getAllByTestId("totals-subtotal")).toHaveLength(10);
    expect(screen.queryByTestId("totals-more")).toBeNull();
    expect(screen.queryByTestId("totals-sums-to")).toBeNull();
    expect(container.innerHTML).not.toContain("border-l");
  });

  it("opens an expanded group whose subgroups are unread with one card placeholder", () => {
    const waiting: MetricGroup = {
      ...createGroup("a", 6),
      hasChildren: true,
      pending: { kind: "groups" },
    };

    render(
      <TotalsGroupList
        {...createProperties({ expanded: new Set(["a"]), groups: [waiting] })}
      />,
    );

    expect(
      screen.getByRole("button", { name: /A/ }).getAttribute("aria-expanded"),
    ).toBe("true");
    const placeholder = screen.getByTestId("layout-group-placeholder");

    expect(placeholder.children).toHaveLength(1);
    // Laid out as the child list is, so the card takes one column as a child does.
    expect(placeholder.className).toBe(TOTALS_GRID_CLASS_NAME);
    expect(placeholder.parentElement?.classList).toContain("@container");
  });

  it("gives the placeholders way to the subgroups once they are read", () => {
    const waiting: MetricGroup = {
      ...createGroup("a", 6),
      hasChildren: true,
      pending: { kind: "groups" },
    };
    const { rerender } = render(
      <TotalsGroupList
        {...createProperties({ expanded: new Set(["a"]), groups: [waiting] })}
      />,
    );

    rerender(
      <TotalsGroupList
        {...createProperties({
          expanded: new Set(["a"]),
          groups: [
            {
              ...createGroup("a", 6, [createGroup("a1", 4)]),
              hasChildren: true,
            },
          ],
          whole: 6,
        })}
      />,
    );

    expect(screen.queryByTestId("layout-group-placeholder")).toBeNull();
    expect(screen.getByText("A1")).toBeDefined();
  });

  it("opens a failed group with no placeholders, its subgroups never read", () => {
    const failed: MetricGroup = { ...createGroup("a", 6), hasChildren: true };

    render(
      <TotalsGroupList
        {...createProperties({ expanded: new Set(["a"]), groups: [failed] })}
      />,
    );

    expect(
      screen.getByRole("button", { name: /A/ }).getAttribute("aria-expanded"),
    ).toBe("true");
    expect(screen.queryByTestId("layout-group-placeholder")).toBeNull();
  });

  it("keeps an expanded group with no subgroups closed, with no placeholders", () => {
    render(
      <TotalsGroupList {...createProperties({ expanded: new Set(["b"]) })} />,
    );

    expect(screen.queryByTestId("layout-group-placeholder")).toBeNull();
    expect(screen.queryByRole("button", { name: /B/ })).toBeNull();
  });

  it("lays the cards in one column until their list is wide", () => {
    render(<TotalsGroupList {...createProperties()} />);

    expect(screen.getByRole("list").className).toContain("grid-cols-1");
    expect(screen.getByRole("list").parentElement?.className).toContain(
      "@container",
    );
  });
});
