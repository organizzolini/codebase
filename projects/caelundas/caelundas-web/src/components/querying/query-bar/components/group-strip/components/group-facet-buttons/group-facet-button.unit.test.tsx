import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GroupFacetButton } from "./group-facet-button";

describe(GroupFacetButton, () => {
  it("removes the group through its options menu", async () => {
    const onRemove = vi.fn<() => void>();

    render(
      <GroupFacetButton
        label="month"
        onRemove={onRemove}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "month options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onRemove).toHaveBeenCalledExactlyOnceWith();
  });
});
