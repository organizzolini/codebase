import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextMenu, ContextMenuContent } from "@codebase/presentation";

import { EventQuerySubmenu } from "./event-query-submenu";

describe(EventQuerySubmenu, () => {
  it("renders nothing when the event has nothing to offer", () => {
    render(
      <EventQuerySubmenu
        icon={null}
        items={{ tags: [], timings: [] }}
        label="Group by"
      />,
    );

    expect(screen.queryByTestId("event-query-submenu")).toBeNull();
  });

  it("draws a disabled row grayed and keeps it from doing anything", async () => {
    const onSelect = vi.fn<() => void>();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventQuerySubmenu
            icon={null}
            items={{
              tags: [
                {
                  checked: false,
                  disabled: true,
                  id: "sign",
                  label: "Sign",
                  onSelect,
                },
              ],
              timings: [],
            }}
            label="Filter by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByTestId("event-query-submenu"));

    const row = await screen.findByRole("menuitemcheckbox", { name: "Sign" });

    expect(row.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(row);

    expect(onSelect).not.toHaveBeenCalled();
  });
});
