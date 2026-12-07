import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SortFacetButton } from "./sort-facet-button";

import type { EventSortLevelInput } from "../../../../../../../graphql/generated/operations";

describe(SortFacetButton, () => {
  it("replaces a sort while preserving its direction", async () => {
    expect.hasAssertions();

    const onSortChange =
      vi.fn<(sorts: EventSortLevelInput[] | undefined) => void>();
    const current = { sortDirection: "DESC", sortKey: "COUNT" } as const;
    render(
      <SortFacetButton
        bySlug={new Map()}
        current={current}
        fields={[]}
        index={0}
        isDefault={false}
        items={[{ label: "Name", value: "name" }]}
        onSortChange={onSortChange}
        sorts={[current]}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Event count, descending" }),
    );
    fireEvent.click(await screen.findByText("Name"));

    expect(onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "NAME" },
    ]);
  });
});
