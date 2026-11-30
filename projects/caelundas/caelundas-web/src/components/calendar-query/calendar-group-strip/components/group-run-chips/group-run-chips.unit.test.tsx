import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GroupRunChips } from "./group-run-chips";

import type { GroupRun } from "../../calendar-group-strip.types";
import type { CascaderNode } from "@codebase/presentation";

const RUNS: GroupRun[] = [
  { field: "month", levels: [{ field: "month" }] },
  { field: "year", levels: [{ field: "year" }] },
];

describe(GroupRunChips, () => {
  it("draws the one Tags chip when the link names no grouping", () => {
    render(
      <GroupRunChips
        defaultLevels={[0, 1]}
        fields={[]}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={() => {}}
        runLevels={[]}
        runs={RUNS}
        value={[]}
        view="table"
        isDefaultGrouping
      />,
    );

    expect(screen.getByText("Tags")).toBeDefined();
    expect(screen.queryByText("month")).toBeNull();
  });

  it("draws a chip per run", () => {
    render(
      <GroupRunChips
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={() => {}}
        runLevels={[[0], [1]]}
        runs={RUNS}
        value={[]}
        view="table"
      />,
    );

    expect(screen.getByText("month")).toBeDefined();
    expect(screen.getByText("year")).toBeDefined();
  });

  it("removes a run from its chip's menu", async () => {
    const onGroupingChange = vi.fn<(grouping: unknown[]) => void>();

    render(
      <GroupRunChips
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
        value={[]}
        view="table"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "month options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "year" },
    ]);
  });

  it("moves a run right from its chip's menu", async () => {
    const onGroupingChange = vi.fn<(grouping: unknown[]) => void>();

    render(
      <GroupRunChips
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
        value={[]}
        view="table"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "month options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: /right/iu }));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "year" },
      { field: "month" },
    ]);
  });

  it("moves a run left from its chip's menu", async () => {
    const onGroupingChange = vi.fn<(grouping: unknown[]) => void>();

    render(
      <GroupRunChips
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
        value={[]}
        view="table"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "year options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: /left/iu }));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "year" },
      { field: "month" },
    ]);
  });

  it("keeps only a run from its chip's menu, and offers it none when it is alone", async () => {
    const onGroupingChange = vi.fn<(grouping: unknown[]) => void>();
    const { unmount } = render(
      <GroupRunChips
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
        value={[]}
        view="table"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "year options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Only" }));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "year" },
    ]);

    unmount();
    render(
      <GroupRunChips
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        onFacetChange={() => {}}
        onGroupingChange={onGroupingChange}
        runLevels={[[0]]}
        runs={RUNS.slice(0, 1)}
        value={[]}
        view="table"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "month options" }));

    const only = await screen.findByRole("menuitem", { name: "Only" });

    expect(only.getAttribute("aria-disabled")).toBe("true");
  });

  describe("a chip's tags menu", () => {
    const ITEMS: CascaderNode[] = [
      {
        children: [{ label: "Fire", value: "fire" }],
        label: "Month",
        value: "month",
      },
      { label: "Year", value: "year" },
    ];

    it("opens on the chip of a run with tags beneath it, and applies a pick whole", async () => {
      const onFacetChange = vi.fn<(value: string[]) => void>();

      render(
        <GroupRunChips
          defaultLevels={[]}
          fields={[]}
          isDefaultGrouping={false}
          items={ITEMS}
          onFacetChange={onFacetChange}
          onGroupingChange={() => {}}
          runLevels={[[0], [1]]}
          runs={RUNS}
          value={["month", "year"]}
          view="table"
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "month" }));
      fireEvent.click(await screen.findByText("Fire"));

      expect(onFacetChange).toHaveBeenCalledExactlyOnceWith([
        "month",
        "year",
        "fire",
      ]);
    });

    it("leaves the chip of a run with nothing beneath it plain", () => {
      render(
        <GroupRunChips
          defaultLevels={[]}
          fields={[]}
          isDefaultGrouping={false}
          items={ITEMS}
          onFacetChange={() => {}}
          onGroupingChange={() => {}}
          runLevels={[[0], [1]]}
          runs={RUNS}
          value={[]}
          view="table"
        />,
      );

      expect(screen.queryByRole("button", { name: "year" })).toBeNull();
      expect(screen.getByText("year")).toBeDefined();
    });
  });
});
