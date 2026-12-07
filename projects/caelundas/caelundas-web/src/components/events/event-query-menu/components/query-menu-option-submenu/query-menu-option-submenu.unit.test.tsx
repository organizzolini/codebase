import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextMenu, ContextMenuContent } from "@codebase/presentation";

import { QueryMenuOptionSubmenu } from "./query-menu-option-submenu";

describe(QueryMenuOptionSubmenu, () => {
  it("renders nothing when the event has nothing to offer", () => {
    render(
      <QueryMenuOptionSubmenu
        icon={null}
        items={{ tags: [], timings: [] }}
        label="Group by"
      />,
    );

    expect(screen.queryByTestId("query-menu-option-submenu")).toBeNull();
  });

  it("shows an ineligible tag without a checkbox or action", async () => {
    const onSelect = vi.fn<() => void>();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <QueryMenuOptionSubmenu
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

    fireEvent.click(screen.getByTestId("query-menu-option-submenu"));

    const row = await screen.findByText("Sign");

    expect(screen.queryByRole("checkbox", { name: "Sign" })).toBeNull();

    fireEvent.click(row);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows a branch count even when the event has no visible children", async () => {
    expect.hasAssertions();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <QueryMenuOptionSubmenu
            icon={null}
            items={{
              tags: [
                {
                  checked: false,
                  count: { picked: 1, total: 3 },
                  id: "sign",
                  label: "Sign",
                  onSelect: vi.fn<() => void>(),
                },
              ],
              timings: [],
            }}
            label="Group by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByTestId("query-menu-option-submenu"));

    await expect(screen.findByText("1/3")).resolves.toBeDefined();
  });

  it("shows a timing choice's detail and direction", async () => {
    expect.hasAssertions();

    const onSelect = vi.fn<() => void>();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <QueryMenuOptionSubmenu
            icon={null}
            items={{
              tags: [],
              timings: [
                {
                  checked: true,
                  detail: "Wednesday",
                  direction: "desc",
                  id: "day",
                  label: "Day",
                  onSelect,
                },
              ],
            }}
            label="Sort by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByTestId("query-menu-option-submenu"));
    const choice = await screen.findByRole("menuitemcheckbox", {
      name: /Day/u,
    });

    expect(screen.getByText(/Wednesday/u).textContent).toContain("↓");

    fireEvent.click(choice);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(
      false,
      expect.objectContaining({ reason: "item-press" }),
    );
  });

  it("focuses tag search when the submenu opens with the keyboard", async () => {
    expect.hasAssertions();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <QueryMenuOptionSubmenu
            icon={null}
            items={{
              tags: [
                {
                  checked: false,
                  id: "sign",
                  label: "Sign",
                  onSelect: vi.fn<() => void>(),
                },
              ],
              timings: [],
            }}
            label="Filter by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    const trigger = screen.getByTestId("query-menu-option-submenu");

    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowRight" });

    const search = await screen.findByPlaceholderText("Search tags...");

    await waitFor(() => {
      expect(document.activeElement).toBe(search);
    });
  });
});
