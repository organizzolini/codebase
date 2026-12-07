import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SortBaseButton } from "./sort-base-button";

import type { EventSortLevelInput } from "../../../../../../../graphql/generated/operations";

describe(SortBaseButton, () => {
  it("retains a hidden sort when selecting another", async () => {
    expect.hasAssertions();

    const onSortChange =
      vi.fn<(sorts: EventSortLevelInput[] | undefined) => void>();
    render(
      <SortBaseButton
        items={[{ label: "Name", value: "NAME" }]}
        onSortChange={onSortChange}
        sorts={[{ sortDirection: "DESC", sortKey: "COUNT" }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Name"));

    expect(onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "COUNT" },
      { sortDirection: "ASC", sortKey: "NAME" },
    ]);
  });
});
