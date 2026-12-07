import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { useEventFilterFields } from "../../../../../hooks/filter-strip/use-event-filter-fields/use-event-filter-fields";
import { EMPTY_EVENT_FILTER } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { FilterCascader } from "./filter-cascader";

import type { EventFilterQuery } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

const { createEventFilterFields } = renderHook(() => useEventFilterFields())
  .result.current;

const FIELDS = createEventFilterFields([
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "aspect",
        isGroupable: false,
        isSortable: false,
        name: "Aspect",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Major",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "folder",
        isFilterable: false,
        name: "Folder",
        path: "Folder",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "minor",
        name: "Minor",
        path: "Folder / Minor",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "ingress",
        name: "Ingress",
        path: "Ingress",
      }),
    ],
  }),
]);

/**
 * Opens a field's row through its caret; pressing its box ticks nothing.
 */
function openField(name: string): void {
  const caret = screen
    .getByText(name)
    .closest('[role="treeitem"]')
    ?.querySelector('[data-slot="cascader-item-expander"]');

  fireEvent.click(caret ?? document.body);
}

describe(FilterCascader, () => {
  it("applies its class name", () => {
    render(
      <FilterCascader
        className="filter-cascader"
        fields={FIELDS}
        onQueryChange={() => {}}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    expect(screen.getByTestId("filter-cascader").className).toBe(
      "filter-cascader",
    );
  });

  it("searches the attributes under its prompt", () => {
    render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={() => {}}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    expect(screen.getByPlaceholderText("Filter by...")).toBeDefined();
    expect(screen.getByText("Type")).toBeDefined();
  });

  it("writes a filter holding the value ticked", async () => {
    const onQueryChange = vi.fn<(query: EventFilterQuery) => void>();

    render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={onQueryChange}
        query={EMPTY_EVENT_FILTER}
      />,
    );
    openField("Type");
    fireEvent.click(await screen.findByText("Ingress"));

    expect(onQueryChange).toHaveBeenCalledWith(
      expect.objectContaining({
        combinator: "and",
        rules: [
          expect.objectContaining({ path: ["tag:type"], value: ["ingress"] }),
        ],
      }),
    );
  });

  it("removes the rule when its last value is unchecked", async () => {
    const onQueryChange = vi.fn<(query: EventFilterQuery) => void>();

    render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={onQueryChange}
        query={{
          combinator: "and",
          id: "root",
          rules: [
            {
              id: "tag:type-picked",
              operator: "is_any_of",
              path: ["tag:type"],
              type: "rule",
              value: ["ingress"],
            },
          ],
          type: "group",
        }}
      />,
    );
    openField("Type");
    fireEvent.click(await screen.findByText("Ingress"));

    expect(onQueryChange).toHaveBeenCalledWith(
      expect.objectContaining({ rules: [] }),
    );
  });

  it("lists a Date item that opens the picker, when it is given a way to", () => {
    const onDateOpen = vi.fn<() => void>();

    render(
      <FilterCascader
        fields={FIELDS}
        onDateOpen={onDateOpen}
        onQueryChange={() => {}}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    expect(screen.getByText("The days the view shows")).toBeDefined();

    fireEvent.click(screen.getByText("Date"));

    expect(onDateOpen).toHaveBeenCalledTimes(1);
  });

  it("has no Date item without one", () => {
    render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={() => {}}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    expect(screen.queryByText("Date")).toBeNull();
  });

  it("only offers checkboxes for filterable tags", () => {
    const onQueryChange = vi.fn<(query: EventFilterQuery) => void>();

    render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={onQueryChange}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    fireEvent.click(screen.getByText("Type"));

    expect(onQueryChange).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Pick Type" })).toBeDefined();
    expect(screen.queryByRole("checkbox", { name: "Pick Folder" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Pick Aspect" })).toBeDefined();
  });

  it("filters by a filterable root and shows it checked", () => {
    const onQueryChange = vi.fn<(query: EventFilterQuery) => void>();
    const { rerender } = render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={onQueryChange}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Pick Type" }));

    const query = onQueryChange.mock.calls[0]?.[0];

    expect(query).toMatchObject({
      rules: [expect.objectContaining({ path: ["tag:type"], value: ["type"] })],
    });

    if (query === undefined) {
      throw new Error("Expected a filter query");
    }

    rerender(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={onQueryChange}
        query={query}
      />,
    );

    expect(
      screen.getByRole("checkbox", { name: "Pick Type" }).dataset["state"],
    ).toBe("checked");
  });

  it("shows a non-filterable root without a checkbox", () => {
    const fields = createEventFilterFields([
      facet({
        id: "type",
        isFilterable: false,
        name: "Type",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "aspect",
            name: "Aspect",
            path: "Aspect",
          }),
        ],
      }),
    ]);

    render(
      <FilterCascader
        fields={fields}
        onQueryChange={() => {}}
        query={EMPTY_EVENT_FILTER}
      />,
    );

    expect(screen.getByText("Type")).toBeDefined();
    expect(screen.queryByRole("checkbox", { name: "Pick Type" })).toBeNull();
  });

  it.each([
    ["children", ["aspect", "ingress"]],
    ["descendants", ["aspect", "major", "minor", "ingress"]],
    ["leaves", ["major", "minor", "ingress"]],
  ])("filters by %s from a branch menu", async (relation, values) => {
    expect.hasAssertions();

    const onQueryChange = vi.fn<(query: EventFilterQuery) => void>();

    render(
      <FilterCascader
        fields={FIELDS}
        onQueryChange={onQueryChange}
        query={EMPTY_EVENT_FILTER}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Filter by tags beneath Type" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: `Filter by ${relation}`,
      }),
    );

    expect(onQueryChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        rules: [expect.objectContaining({ path: ["tag:type"], value: values })],
      }),
    );
  });
});
