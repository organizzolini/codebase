import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DERIVED_FACETS } from "../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../event-group-model/event-group-fields.utilities";

import { GroupFacetButtons } from "./group-facet-buttons";

import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { GroupRun } from "../../group-strip.types";
import type { CascaderNode } from "@codebase/presentation";

const RUNS: GroupRun[] = [
  { field: "month", levels: [{ field: "month" }] },
  { field: "year", levels: [{ field: "year" }] },
];

describe(GroupFacetButtons, () => {
  it("draws the one Tags chip when the link names no grouping", () => {
    render(
      <GroupFacetButtons
        defaultLevels={[0, 1]}
        fields={[]}
        items={[]}
        layout="table"
        onGroupingChange={() => {}}
        runLevels={[]}
        runs={RUNS}
        isDefaultGrouping
      />,
    );

    expect(screen.getByText("Tags")).toBeDefined();
    expect(screen.queryByText("month")).toBeNull();
  });

  it("draws a chip per run", () => {
    render(
      <GroupFacetButtons
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        layout="table"
        onGroupingChange={() => {}}
        runLevels={[[0], [1]]}
        runs={RUNS}
      />,
    );

    expect(screen.getByText("month")).toBeDefined();
    expect(screen.getByText("year")).toBeDefined();
  });

  it("removes a run from its chip's menu", async () => {
    const onGroupingChange = vi.fn<(grouping: unknown[]) => void>();

    render(
      <GroupFacetButtons
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        layout="table"
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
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
      <GroupFacetButtons
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        layout="table"
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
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
      <GroupFacetButtons
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        layout="table"
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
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
      <GroupFacetButtons
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        layout="table"
        onGroupingChange={onGroupingChange}
        runLevels={[[0], [1]]}
        runs={RUNS}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "year options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Only" }));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "year" },
    ]);

    unmount();
    render(
      <GroupFacetButtons
        defaultLevels={[]}
        fields={[]}
        isDefaultGrouping={false}
        items={[]}
        layout="table"
        onGroupingChange={onGroupingChange}
        runLevels={[[0]]}
        runs={RUNS.slice(0, 1)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "month options" }));

    const only = await screen.findByRole("menuitem", { name: "Only" });

    expect(only.getAttribute("aria-disabled")).toBe("true");
  });

  describe("a chip's menu", () => {
    const FIELDS = createEventGroupFields([...DERIVED_FACETS]);
    const ITEMS: CascaderNode[] = [
      { label: "Month", value: "month" },
      { label: "Year", value: "year" },
      { label: "Day", value: "day" },
    ];

    it("lists the whole tree on every chip, and adds the row ticked to the chip's rows", async () => {
      const onGroupingChange =
        vi.fn<(grouping: EventGroupLevelInput[]) => void>();

      render(
        <GroupFacetButtons
          defaultLevels={[]}
          fields={FIELDS}
          isDefaultGrouping={false}
          items={ITEMS}
          layout="table"
          onGroupingChange={onGroupingChange}
          runLevels={[[0], [1]]}
          runs={RUNS}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Start / Month" }));
      fireEvent.click(await screen.findByText("Day"));

      expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
        { field: "month" },
        { field: "day" },
        { field: "year" },
      ]);
    });

    it("moves a facet another chip holds to the chip picked from", async () => {
      const onGroupingChange =
        vi.fn<(grouping: EventGroupLevelInput[]) => void>();

      render(
        <GroupFacetButtons
          defaultLevels={[]}
          fields={FIELDS}
          isDefaultGrouping={false}
          items={ITEMS}
          layout="table"
          onGroupingChange={onGroupingChange}
          runLevels={[[0], [1]]}
          runs={RUNS}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Start / Month" }));
      fireEvent.click(await screen.findByText("Year"));

      expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
        { field: "year" },
        { field: "month" },
      ]);
    });
  });
});
