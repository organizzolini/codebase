import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SortBaseButton } from "./sort-base-button";

import type { GroupSort } from "../../../group-strip/components/event-group-tree/event-group-tree.types";

describe(SortBaseButton, () => {
  it("retains a hidden sort when selecting another", async () => {
    expect.hasAssertions();

    const onSortChange = vi.fn<(sorts: GroupSort[] | undefined) => void>();
    render(
      <SortBaseButton
        items={[{ label: "Name", value: "name" }]}
        onSortChange={onSortChange}
        sorts={[{ direction: "desc", key: "count" }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Name"));

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "desc", key: "count" },
      { direction: "asc", key: "name" },
    ]);
  });
});
