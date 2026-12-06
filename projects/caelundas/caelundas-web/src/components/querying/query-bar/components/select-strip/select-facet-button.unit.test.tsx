import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { SelectFacetButton } from "./select-facet-button";

describe(SelectFacetButton, () => {
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("does not duplicate a selection already present when replacing a facet", async () => {
    const handleColumnsChange =
      vi.fn<(values: readonly string[] | undefined) => void>();

    render(
      <SelectFacetButton
        column={{ id: "name", kind: "name", label: "Name" }}
        index={0}
        select={{
          handleColumnsChange,
          handleMove: vi.fn<(index: number, step: -1 | 1) => void>(),
          handleOnly: vi.fn<(id: string) => void>(),
          handleRemove: vi.fn<(index: number) => void>(),
          ids: ["name", "start"],
          items: [
            { label: "Name", value: "name" },
            { label: "Start", value: "start" },
          ],
          shown: [
            { id: "name", kind: "name", label: "Name" },
            { id: "start", kind: "start", label: "Start" },
          ],
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: "Start" }));

    expect(handleColumnsChange).toHaveBeenCalledWith(["start"]);
  });
});
